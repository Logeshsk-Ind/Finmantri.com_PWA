import type { ReactNode } from 'react';
import { WelcomeRole } from './pages/auth/WelcomeRole';
import { TermsAndConditions } from './pages/auth/TermsAndConditions';
import { EnterMobile } from './pages/auth/EnterMobile';
import { EnterOtp } from './pages/auth/EnterOtp';
import { LoginPreference } from './pages/auth/LoginPreference';
import { CreatePassword } from './pages/auth/CreatePassword';
import { Login } from './pages/auth/Login';
import { ForgotPassword } from './pages/auth/ForgotPassword';
import { CustomerHome } from './pages/customer/CustomerHome';
import { Calculators } from './pages/customer/Calculators';
import { CalculatorInput } from './pages/customer/CalculatorInput';
import { CalculatorResult } from './pages/customer/CalculatorResult';
import { LoansList } from './pages/customer/LoansList';
import { LoanRequest } from './pages/customer/LoanRequest';
import { InsuranceList } from './pages/customer/InsuranceList';
import { TermLifeRequest } from './pages/customer/TermLifeRequest';
import { ReferEarn } from './pages/customer/ReferEarn';
import { CibilCheck } from './pages/customer/CibilCheck';
import { CustomerDashboard } from './pages/customer/CustomerDashboard';
import { RequestDetail } from './pages/customer/RequestDetail';
import { CustomerProfile } from './pages/customer/CustomerProfile';
import { CustomerBasicProfile } from './pages/customer/CustomerBasicProfile';
import { CustomerAddress } from './pages/customer/CustomerAddress';
import { CustomerChangePassword } from './pages/customer/CustomerChangePassword';
import { CustomerHelp } from './pages/customer/CustomerHelp';
import { CustomerWallet } from './pages/customer/CustomerWallet';
import { SavingAccountApplication } from './pages/customer/SavingAccountApplication';
import { ProductDetailPage, PRODUCT_CONFIGS } from './pages/products/ProductDetailPage';
import { DematApplicationPending } from './pages/products/DematApplicationPending';
import { PartnerHome } from './pages/partner/PartnerHome';
import { AddLeads } from './pages/partner/AddLeads';
import { LeadForm } from './pages/partner/LeadForm';
import { CallbackForm } from './pages/partner/CallbackForm';
import { PartnerDashboard } from './pages/partner/PartnerDashboard';
import { Training } from './pages/partner/Training';
import { Brochures } from './pages/partner/Brochures';
import { VisitingCard } from './pages/partner/VisitingCard';
import { PartnerRefer } from './pages/partner/PartnerRefer';
import { PartnerWebsite } from './pages/partner/PartnerWebsite';
import { MyQrCode } from './pages/partner/MyQrCode';
import { Wallet } from './pages/partner/Wallet';
import { PartnerCibilCheck } from './pages/partner/PartnerCibilCheck';
import { PartnerProfile } from './pages/partner/PartnerProfile';
import { BasicProfileInfo } from './pages/partner/BasicProfileInfo';
import { UpdateStoreDetails } from './pages/partner/UpdateStoreDetails';
import { CommunicationAddress } from './pages/partner/CommunicationAddress';
import { KycUpload } from './pages/partner/KycUpload';
import { BankDetails } from './pages/partner/BankDetails';
import { Checklist } from './pages/partner/Checklist';
import { LeadPayoutRules } from './pages/partner/LeadPayoutRules';
import { AboutUs } from './pages/partner/AboutUs';
import { HelpSupport } from './pages/partner/HelpSupport';
import { Notifications } from './pages/partner/Notifications';
import { PartnerMenu } from './pages/partner/PartnerMenu';
import { PartnerPersonalWebsite } from './pages/partner/PartnerPersonalWebsite';
import { ScreenPending } from './components/ScreenPending';

/**
 * Route table. Every Figma screen has an entry.
 * Built screens render their component. Others show a placeholder with the Figma ID.
 */
export type AppRoute = { path: string; figmaId: string; title: string; element: ReactNode };

const pending = (path: string, figmaId: string, title: string): AppRoute => ({
  path, figmaId, title, element: <ScreenPending figmaId={figmaId} title={title} />
});

export const ROUTES: AppRoute[] = [
  // Auth
  { path: '/', figmaId: '92:107', title: 'Welcome and role', element: <WelcomeRole /> },
  { path: '/terms', figmaId: '92:889', title: 'Terms and conditions', element: <TermsAndConditions /> },
  { path: '/login/mobile', figmaId: '92:2', title: 'Enter mobile number', element: <EnterMobile /> },
  { path: '/login/otp', figmaId: '92:33', title: 'Enter OTP', element: <EnterOtp /> },
  { path: '/login/preference', figmaId: '92:64', title: 'How do you want to log in?', element: <LoginPreference /> },
  { path: '/login/create-password', figmaId: '92:284', title: 'Create password', element: <CreatePassword /> },
  { path: '/login', figmaId: '92:328', title: 'Log in', element: <Login /> },
  { path: '/forgot-password', figmaId: 'not in Figma (Q8)', title: 'Forgot password', element: <ForgotPassword /> },

  // Customer
  { path: '/customer/home', figmaId: '92:158', title: 'Home', element: <CustomerHome /> },
  // No Figma screen for customer Add Leads. Confirm with owner.
  { path: '/customer/add-lead', figmaId: 'NOT IN FIGMA (confirm with owner)', title: 'Add Leads', element: <LoansList /> },
  { path: '/customer/calculators', figmaId: '96:2', title: 'Financial calculators', element: <Calculators /> },
  { path: '/customer/calculators/:slug', figmaId: '96:184', title: 'Calculator input', element: <CalculatorInput /> },
  { path: '/customer/calculators/:slug/result', figmaId: '96:238', title: 'Calculator result', element: <CalculatorResult /> },
  { path: '/customer/loans', figmaId: '92:433', title: 'Loans', element: <LoansList /> },
  { path: '/customer/loans/:product', figmaId: '93:147', title: 'Loan request', element: <LoanRequest /> },
  { path: '/customer/insurance', figmaId: '93:213', title: 'Insurance', element: <InsuranceList /> },
  { path: '/customer/insurance/term-life', figmaId: '93:267', title: 'Term Life request', element: <TermLifeRequest /> },
  { path: '/customer/refer', figmaId: '92:379', title: 'Refer and Earn', element: <ReferEarn /> },
  { path: '/customer/cibil', figmaId: '92:497', title: 'CIBIL score check', element: <CibilCheck /> },
  pending('/customer/cibil/result', 'NOT IN FIGMA (Q9b)', 'CIBIL result'),
  { path: '/customer/dashboard', figmaId: '98:821', title: 'My dashboard', element: <CustomerDashboard /> },
  { path: '/customer/requests/:id', figmaId: '98:1029', title: 'Request detail', element: <RequestDetail /> },
  { path: '/customer/profile', figmaId: '93:324', title: 'My profile', element: <CustomerProfile /> },
  { path: '/customer/profile/basic', figmaId: 'NOT IN FIGMA', title: 'Basic profile information', element: <CustomerBasicProfile /> },
  { path: '/customer/profile/address', figmaId: 'NOT IN FIGMA', title: 'Communication address', element: <CustomerAddress /> },
  { path: '/customer/profile/change-password', figmaId: 'NOT IN FIGMA', title: 'Change password', element: <CustomerChangePassword /> },
  { path: '/customer/help', figmaId: 'NOT IN FIGMA', title: 'Help and support', element: <CustomerHelp /> },
  { path: '/customer/wallet', figmaId: 'NOT IN FIGMA', title: 'My wallet', element: <CustomerWallet /> },
  { path: '/customer/saving-account', figmaId: 'NOT IN FIGMA', title: 'Saving Account application', element: <SavingAccountApplication product="saving" /> },
  { path: '/customer/demat-account', figmaId: 'NOT IN FIGMA', title: 'Demat account application', element: <SavingAccountApplication product="demat" /> },
  { path: '/customer/cards/visa', figmaId: 'NOT IN FIGMA', title: 'Visa card application', element: <SavingAccountApplication product="visa" /> },

  // Product detail pages (shared by customer and partner)
  { path: '/products/personal-loan', figmaId: '92:557', title: 'Personal Loan', element: <ProductDetailPage config={PRODUCT_CONFIGS['personal-loan']} /> },
  { path: '/products/car-loan', figmaId: '92:757', title: 'Car Loan', element: <ProductDetailPage config={PRODUCT_CONFIGS['car-loan']} /> },
  { path: '/products/home-loan', figmaId: '92:853', title: 'Home Loan', element: <ProductDetailPage config={PRODUCT_CONFIGS['home-loan']} /> },
  { path: '/products/business-loan', figmaId: '93:2', title: 'Business Loan', element: <ProductDetailPage config={PRODUCT_CONFIGS['business-loan']} /> },
  { path: '/products/education-loan', figmaId: '93:39', title: 'Education Loan', element: <ProductDetailPage config={PRODUCT_CONFIGS['education-loan']} /> },
  { path: '/products/gold-loan', figmaId: '93:89', title: 'Gold Loan', element: <ProductDetailPage config={PRODUCT_CONFIGS['gold-loan']} /> },
  { path: '/products/saving-accounts', figmaId: '93:592', title: 'Saving Accounts', element: <ProductDetailPage config={PRODUCT_CONFIGS['saving-accounts']} /> },
  { path: '/products/visa-card', figmaId: '93:623', title: 'Visa Card', element: <ProductDetailPage config={PRODUCT_CONFIGS['visa-card']} /> },
  { path: '/products/demat-account', figmaId: '93:654', title: 'Demat Account', element: <ProductDetailPage config={PRODUCT_CONFIGS['demat-account']} /> },
  { path: '/demat-application', figmaId: 'NOT IN FIGMA', title: 'Demat application', element: <DematApplicationPending /> },
  { path: '/products/health-insurance', figmaId: '93:680', title: 'Health Insurance', element: <ProductDetailPage config={PRODUCT_CONFIGS['health-insurance']} /> },
  { path: '/products/vehicle-insurance', figmaId: '93:737', title: 'Vehicle Insurance', element: <ProductDetailPage config={PRODUCT_CONFIGS['vehicle-insurance']} /> },
  { path: '/products/home-insurance', figmaId: '93:792', title: 'Home Insurance', element: <ProductDetailPage config={PRODUCT_CONFIGS['home-insurance']} /> },
  { path: '/products/term-life-insurance', figmaId: '93:836', title: 'Term Life Insurance', element: <ProductDetailPage config={PRODUCT_CONFIGS['term-life-insurance']} /> },

  // Partner
  { path: '/partner/home', figmaId: '92:625', title: 'Partner home', element: <PartnerHome /> },
  { path: '/partner/add-leads', figmaId: '93:453', title: 'Add leads', element: <AddLeads /> },
  { path: '/partner/lead-form', figmaId: '93:534', title: 'Lead form', element: <LeadForm /> },
  { path: '/partner/callback', figmaId: '93:872', title: 'Callback form', element: <CallbackForm /> },
  { path: '/partner/dashboard', figmaId: '93:954', title: 'My dashboard', element: <PartnerDashboard /> },
  { path: '/partner/training', figmaId: '93:1049', title: 'Training', element: <Training /> },
  { path: '/partner/brochures', figmaId: '93:1132', title: 'Brochures and posters', element: <Brochures /> },
  { path: '/partner/visiting-card', figmaId: '95:1578', title: 'Visiting card', element: <VisitingCard /> },
  { path: '/partner/refer', figmaId: '95:1178', title: 'Refer and Earn', element: <PartnerRefer /> },
  { path: '/partner/website', figmaId: '95:1249', title: 'Website', element: <PartnerWebsite /> },
  { path: '/partner/qr', figmaId: '92:801', title: 'My QR code', element: <MyQrCode /> },
  { path: '/partner/wallet', figmaId: '95:1307', title: 'Wallet', element: <Wallet /> },
  { path: '/partner/cibil', figmaId: '95:1636', title: 'CIBIL check', element: <PartnerCibilCheck /> },
  { path: '/partner/profile', figmaId: '95:1703', title: 'My profile', element: <PartnerProfile /> },
  { path: '/partner/profile/basic', figmaId: '95:1346', title: 'Basic profile information', element: <BasicProfileInfo /> },
  { path: '/partner/profile/store', figmaId: 'NOT IN FIGMA', title: 'Update store details', element: <UpdateStoreDetails /> },
  { path: '/partner/profile/address', figmaId: '95:1412', title: 'Communication address', element: <CommunicationAddress /> },
  { path: '/partner/profile/kyc', figmaId: '97:2', title: 'KYC details upload', element: <KycUpload /> },
  { path: '/partner/profile/bank', figmaId: '97:54', title: 'Bank details', element: <BankDetails /> },
  { path: '/partner/checklist', figmaId: '95:1813', title: 'Checklist', element: <Checklist /> },
  { path: '/partner/rules', figmaId: '95:1846', title: 'Lead and payout rules', element: <LeadPayoutRules /> },
  { path: '/partner/about', figmaId: '95:1874', title: 'About us', element: <AboutUs /> },
  { path: '/partner/help', figmaId: '95:1898', title: 'Help and support', element: <HelpSupport /> },
  { path: '/partner/notifications', figmaId: '95:1961', title: 'Notifications', element: <Notifications /> },
  { path: '/partner/menu', figmaId: '95:1981', title: 'Menu', element: <PartnerMenu /> },
  // Public page opened when a partner's shared link is tapped (Q5)
  { path: '/p/:code', figmaId: '95:1467', title: 'Partner personal website', element: <PartnerPersonalWebsite /> }
];
