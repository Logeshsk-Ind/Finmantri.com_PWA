import express, { Router } from 'express';
import type Database from 'better-sqlite3';
import { resolve } from 'node:path';
import { z } from 'zod';
import { config } from '../config.js';
import { requireRole } from '../core/context.js';
import { defineRoute } from '../core/defineRoute.js';
import { notFound, unavailable } from '../core/errors.js';
import { parseInput } from '../core/validation.js';
import {
  deleteProfileImage,
  PROFILE_IMAGE_MAX_BYTES,
  readProfileImage,
  saveProfileImage,
  validateProfileImage
} from '../services/profileImageStorage.js';

const PROFILE_STATUS = ['VERIFIED', 'ACTION REQUIRED', 'PENDING VERIFICATION'] as const;
const STATE_NAMES = [
  'Andhra Pradesh', 'Delhi', 'Gujarat', 'Karnataka', 'Kerala', 'Maharashtra',
  'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal'
] as const;
const OCCUPATIONS = ['Salaried', 'Self-employed', 'Business owner', 'Insurance agent', 'Retired', 'Student', 'Other'] as const;
const mobilePattern = /^[6-9]\d{9}$/;

const basicProfileSchema = z.object({
  fullName: z.string().trim().min(3).max(120).regex(/^[A-Za-z. ]+$/),
  email: z.string().trim().email().max(254),
  mobile: z.string().trim().regex(mobilePattern),
  alternateMobile: z.string().trim().max(10).refine(
    value => value === '' || mobilePattern.test(value),
    'Alternate mobile must be a valid mobile number'
  ),
  occupation: z.enum(OCCUPATIONS),
  experienceYears: z.string().regex(/^\d{1,2}$/).transform(Number).refine(value => value <= 60)
}).superRefine((value, ctx) => {
  if (value.alternateMobile && value.alternateMobile === value.mobile) {
    ctx.addIssue({ code: 'custom', path: ['alternateMobile'], message: 'Alternate mobile must differ from the main mobile' });
  }
});

const addressSchema = z.object({
  line1: z.string().trim().min(5).max(100).refine(value => /[A-Za-z]/.test(value)),
  area: z.string().trim().min(1).max(100),
  city: z.string().trim().min(1).max(100),
  state: z.enum(STATE_NAMES),
  pincode: z.string().trim().regex(/^\d{6}$/)
});

interface PartnerProfileRow {
  actor_id: string;
  display_name: string;
  email: string;
  mobile: string;
  alternate_mobile: string;
  occupation: string;
  experience_years: number;
  basic_status: typeof PROFILE_STATUS[number];
  basic_reason: string;
  address_line1: string;
  address_area: string;
  address_city: string;
  address_state: string;
  address_pincode: string;
  address_status: typeof PROFILE_STATUS[number];
  address_reason: string;
  avatar_key: string | null;
  avatar_mime: 'image/jpeg' | 'image/png' | null;
  created_at: string;
  updated_at: string;
}

const profileRow = (db: Database.Database, actorId: string): PartnerProfileRow => {
  const timestamp = new Date().toISOString();
  db.prepare(`
    INSERT INTO partner_profiles (actor_id, created_at)
    VALUES (?, ?)
    ON CONFLICT(actor_id) DO NOTHING
  `).run(actorId, timestamp);
  return db.prepare('SELECT * FROM partner_profiles WHERE actor_id = ?')
    .get(actorId) as PartnerProfileRow;
};

const profileResponse = (row: PartnerProfileRow) => ({
  basic: {
    fullName: row.display_name,
    email: row.email,
    mobile: row.mobile,
    alternateMobile: row.alternate_mobile,
    occupation: row.occupation,
    experienceYears: String(row.experience_years),
    status: row.basic_status,
    reason: row.basic_reason
  },
  address: {
    line1: row.address_line1,
    area: row.address_area,
    city: row.address_city,
    state: row.address_state,
    pincode: row.address_pincode,
    status: row.address_status,
    reason: row.address_reason
  },
  avatarAvailable: row.avatar_key !== null,
  updatedAt: row.updated_at || null
});

export const createPartnerProfileRouter = (
  db: Database.Database,
  imageDirectory = resolve(process.cwd(), config.profileImageDirectory)
): Router => {
  const router = Router();
  const privateImageDirectory = resolve(imageDirectory);

  router.get('/profile', defineRoute(ctx => {
    const actor = requireRole(ctx, 'partner');
    return profileResponse(profileRow(db, actor.id));
  }));

  router.put('/profile/basic', defineRoute(ctx => {
    const actor = requireRole(ctx, 'partner');
    const body = parseInput(basicProfileSchema, ctx.req.body);
    const timestamp = new Date().toISOString();
    db.prepare(`
      INSERT INTO partner_profiles (
        actor_id, display_name, email, mobile, alternate_mobile, occupation,
        experience_years, basic_status, basic_reason, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING VERIFICATION', ?, ?, ?)
      ON CONFLICT(actor_id) DO UPDATE SET
        display_name = excluded.display_name, email = excluded.email, mobile = excluded.mobile,
        alternate_mobile = excluded.alternate_mobile, occupation = excluded.occupation,
        experience_years = excluded.experience_years, basic_status = excluded.basic_status,
        basic_reason = excluded.basic_reason, updated_at = excluded.updated_at
    `).run(
      actor.id, body.fullName, body.email, body.mobile, body.alternateMobile, body.occupation,
      body.experienceYears, 'Sent for verification by your Relationship Manager.', timestamp, timestamp
    );
    return profileResponse(profileRow(db, actor.id));
  }));

  router.put('/profile/address', defineRoute(ctx => {
    const actor = requireRole(ctx, 'partner');
    const body = parseInput(addressSchema, ctx.req.body);
    const timestamp = new Date().toISOString();
    db.prepare(`
      INSERT INTO partner_profiles (
        actor_id, address_line1, address_area, address_city, address_state,
        address_pincode, address_status, address_reason, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'PENDING VERIFICATION', ?, ?, ?)
      ON CONFLICT(actor_id) DO UPDATE SET
        address_line1 = excluded.address_line1, address_area = excluded.address_area,
        address_city = excluded.address_city, address_state = excluded.address_state,
        address_pincode = excluded.address_pincode, address_status = excluded.address_status,
        address_reason = excluded.address_reason, updated_at = excluded.updated_at
    `).run(
      actor.id, body.line1, body.area, body.city, body.state, body.pincode,
      'Sent for verification by your Relationship Manager.', timestamp, timestamp
    );
    return profileResponse(profileRow(db, actor.id));
  }));

  router.put(
    '/profile/avatar',
    express.raw({ type: ['image/jpeg', 'image/png'], limit: PROFILE_IMAGE_MAX_BYTES }),
    defineRoute(async ctx => {
      const actor = requireRole(ctx, 'partner');
      const { mime, bytes } = validateProfileImage(ctx.req.is(['image/jpeg', 'image/png']), ctx.req.body);
      const previous = profileRow(db, actor.id);
      const key = await saveProfileImage(privateImageDirectory, mime, bytes);
      const timestamp = new Date().toISOString();

      try {
        db.prepare(`
          UPDATE partner_profiles SET avatar_key = ?, avatar_mime = ?, updated_at = ?
          WHERE actor_id = ?
        `).run(key, mime, timestamp, actor.id);
      } catch {
        await deleteProfileImage(privateImageDirectory, key);
        throw unavailable('PROFILE_SAVE_FAILED', 'Profile image could not be saved');
      }

      if (previous.avatar_key) {
        await deleteProfileImage(privateImageDirectory, previous.avatar_key);
      }
      return profileResponse(profileRow(db, actor.id));
    })
  );

  router.get('/profile/avatar', defineRoute(async ctx => {
    const actor = requireRole(ctx, 'partner');
    const row = profileRow(db, actor.id);
    if (!row.avatar_key || !row.avatar_mime) throw notFound('Profile image');
    const bytes = await readProfileImage(privateImageDirectory, row.avatar_key);
    ctx.res
      .status(200)
      .type(row.avatar_mime)
      .set({
        'Cache-Control': 'private, no-store',
        'Content-Disposition': 'inline; filename="profile-image"',
        'X-Content-Type-Options': 'nosniff'
      })
      .send(bytes);
    return undefined;
  }));

  return router;
};
