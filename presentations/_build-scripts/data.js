// Content of the 28 Dec demo package: applications, actors, personas, walkthroughs.
// Never use the words mockup / prototype / simulator in any text here.

const APPS = {
  FU: { name: 'Fazaa Unified', short: 'FU', color: '0F1A33', who: 'Fazaa staff', what: 'The staff back office and single source of truth: partners, contracts, approvals, members, payments, website operations, cars and settings.', signin: 'Microsoft work account (single sign-on); roles come from the directory', shot: 'fu/x-home' },
  BPP: { name: 'Beneficial Partner Portal', short: 'BPP', color: '233F8F', who: 'Government and corporate entities', what: 'Entity self-service: agreement review, employee members, bulk uploads, email domains, billing and requests.', signin: 'Email and password plus authenticator app (two-factor); first access by invitation link', shot: 'pp/b_dash' },
  MPP: { name: 'Merchant Partner Portal', short: 'MPP', color: '2F6FB2', who: 'Merchants, their offers officers and branch cashiers', what: 'Merchant self-service: contract, brands and branches, offers, vouchers, inventory, payments, verify & redeem at the counter.', signin: 'Email and password plus authenticator app (two-factor); cashiers get a counter-only role', shot: 'pp/m_mpp_dashboard' },
  PWS: { name: 'Fazaa Public Website', short: 'PWS', color: 'C99A2E', who: 'Everyone (visitors)', what: 'Offers, vouchers, events, partners, membership plans, Cars, Amakin, Stores, news and content, in Arabic and English.', signin: 'No sign-in needed', shot: 'ws/pub-home' },
  MWS: { name: 'Fazaa Member Website', short: 'MWS', color: 'A87A16', who: 'Members and their families', what: 'The member area: digital card, memberships, renew and upgrade, cart and payment, codes, trips, orders, savings and support.', signin: 'UAE PASS; employees of an entity can also join with their work email', shot: 'ws/mem-overview' },
  APP: { name: 'Fazaa Mobile App', short: 'APP', color: '1F7A5C', who: 'Members on iPhone and Android', what: 'The redesigned member app: live card with QR, offers, vouchers, Stores, Cars, Events, Amakin, Ask Fazaa, Arabic and dark mode.', signin: 'UAE PASS on the phone; limited, device-based sign-in (a set number of devices per member)', shot: 'mobile' },
  CMS: { name: 'Website Content Management', short: 'CMS', color: '6B4FA0', who: 'Marketing and content staff', what: 'Pages, news, banners and pictures of the website, with writer and publisher roles.', signin: 'Same Fazaa staff account (single sign-on) with a content role', shot: 'ws/cms-home' },
  API: { name: 'Partner API', short: 'PAPI', color: '4B5563', who: 'Merchant point-of-sale and partner systems', what: 'Check a membership, record a redemption and the saving, from the partner\'s own system; every call logged per key.', signin: 'Per-merchant API key, requested and approved through the portals', shot: 'pp/m_settings_integration' },
  CARS: { name: 'Fazaa Cars (Speed integration)', short: 'CARS', color: '9A3B3B', who: 'Cars department', what: 'Lease, used and daily cars: requests, documents, approvals, contracts, instalments and vehicle stock, connected to Speed.', signin: 'Through Fazaa Unified (staff single sign-on, Cars role)', shot: 'fu/e-cars-vehicles' },
};

const ROLES = [
  // [group, actor, persona, apps, sign-in, can do]
  ['Fazaa staff', 'Super Admin', 'Huda Al Mansoori', 'FU', 'Microsoft SSO', 'Everything in FU; staff and roles overview, settings'],
  ['Fazaa staff', 'Key Account Manager (KAM)', 'Khalid Rahman', 'FU', 'Microsoft SSO', 'Owns partners: entities, agreements, merchants, contracts, offers, first approval'],
  ['Fazaa staff', 'Membership officer', 'Mariam Saeed', 'FU', 'Microsoft SSO', 'Member lists, uploads, domains, renewals, member profile actions'],
  ['Fazaa staff', 'Configuration manager', 'Mariam Saeed', 'FU', 'Microsoft SSO', 'Lists and policy values, with versions and history'],
  ['Fazaa staff', 'Finance', 'Aisha Karim', 'FU', 'Microsoft SSO', 'Finance review, billing, proofs, invoices, credit, merchant payments, refunds'],
  ['Fazaa staff', 'Legal', 'Omar Haddad', 'FU', 'Microsoft SSO', 'Legal review of contracts, agreements, offer and voucher items'],
  ['Fazaa staff', 'Management', 'Saeed Al Falasi', 'FU · CMS', 'Microsoft SSO', 'Final approval and signature; publishes website content'],
  ['Fazaa staff', 'Marketing & content', 'Noor Al Kaabi', 'FU · CMS', 'Microsoft SSO', 'Design and publishing, promotions, events, website content'],
  ['Fazaa staff', 'Customer support', 'Layla Al Nuaimi', 'FU', 'Microsoft SSO', 'Tickets with SLA, escalation, refunds'],
  ['Fazaa staff', 'Service centre', 'Salem Al Dhaheri', 'FU', 'Microsoft SSO', 'Counter: Emirates ID reading, walk-in registration and payment'],
  ['Fazaa staff', 'Cars officer', 'Hamad Al Shamsi', 'FU (Cars)', 'Microsoft SSO', 'Car requests, documents, contracts, instalments, vehicles'],
  ['Fazaa staff', 'Event gate', 'Yousef Al Hammadi', 'FU (Gate)', 'Microsoft SSO', 'Scan or type a ticket, admit or refuse'],
  ['Beneficial partner', 'Entity Partner Admin', 'Noura Al Hashimi (Al Noor Health Group)', 'BPP', 'Email + password + authenticator', 'Agreement, members, domains, billing, users and roles, profile'],
  ['Beneficial partner', 'Members officer', 'Yousef Darwish (Al Noor)', 'BPP', 'Email + password + authenticator', 'Members, uploads and change requests, domains'],
  ['Merchant partner', 'Merchant Partner Admin', 'Golden Dunes Hospitality admin', 'MPP · BPP', 'Email + password + authenticator', 'Contract, brands, offers, vouchers, inventory, payments; also Beneficial'],
  ['Merchant partner', 'Offers officer', 'Rania Saleh (Golden Dunes)', 'MPP', 'Email + password + authenticator', 'Brands, offers and vouchers, send to Fazaa'],
  ['Merchant partner', 'Branch cashier', 'Arjun Menon (Golden Dunes)', 'MPP', 'Email + password + authenticator', 'Verify & redeem only'],
  ['Merchant partner', 'New merchant (applicant)', 'Oasis Fitness Club / Lina Haddad (Desert Screens)', 'MPP (public join)', 'No sign-in to apply; invitation after approval', 'Apply, track status, complete setup'],
  ['Partner system', 'Point of sale / partner system', 'Golden Dunes POS', 'Partner API', 'API key', 'Check a member, record a redemption'],
  ['Member', 'Entity employee (paid by the entity)', 'Ahmed Al Mansoori, Priya Nair, Hessa Al Ketbi', 'MWS · APP', 'UAE PASS', 'Card, offers, codes, family, orders, support'],
  ['Member', 'Dependant (family)', 'Rashid Al Mansoori', 'MWS · APP', 'UAE PASS', 'Own membership only'],
  ['Member', 'Self-paid member', 'Fatima Al Zaabi', 'MWS · APP', 'UAE PASS', 'Renew, upgrade, pay online'],
  ['Visitor', 'Visitor / future member', 'Sara Khan', 'PWS · MWS', 'None, then UAE PASS', 'Browse, buy an individual membership, apply to initiatives'],
];

const PERSONAS = {
  khalid: ['Khalid Rahman', 'Key Account Manager', 'FU'],
  mariam: ['Mariam Saeed', 'Membership officer', 'FU'],
  aisha: ['Aisha Karim', 'Finance', 'FU'],
  omar: ['Omar Haddad', 'Legal', 'FU'],
  saeed: ['Saeed Al Falasi', 'Management (final approval)', 'FU · CMS'],
  noor: ['Noor Al Kaabi', 'Marketing & content', 'FU · CMS'],
  reem: ['Reem Al Suwaidi', 'Media team (final approval of published items)', 'FU'],
  huda: ['Huda Al Mansoori', 'Super Admin', 'FU'],
  layla: ['Layla Al Nuaimi', 'Customer support', 'FU'],
  hamad: ['Hamad Al Shamsi', 'Cars officer', 'FU'],
  yousefg: ['Yousef Al Hammadi', 'Event gate', 'FU'],
  noura: ['Noura Al Hashimi', 'Partner Admin, Al Noor Health Group', 'BPP'],
  yousefd: ['Yousef Darwish', 'Members officer, Al Noor', 'BPP'],
  dunes: ['Golden Dunes admin', 'Partner Admin, Golden Dunes Hospitality', 'MPP · BPP'],
  rania: ['Rania Saleh', 'Offers officer, Golden Dunes', 'MPP'],
  arjun: ['Arjun Menon', 'Branch cashier, Golden Dunes', 'MPP'],
  oasis: ['Oasis Fitness Club', 'Applicant merchant', 'MPP (join)'],
  lina: ['Lina Haddad', 'Partner Admin, Desert Screens Cinema', 'MPP'],
  ahmed: ['Ahmed Al Mansoori', 'Member: Gold (Al Noor) and Platinum self-paid', 'MWS · APP'],
  priya: ['Priya Nair', 'Member: Silver (Golden Dunes)', 'APP · MWS'],
  fatima: ['Fatima Al Zaabi', 'Self-paid member, expired', 'MWS'],
  hessa: ['Hessa Al Ketbi', 'Member of two entities', 'MWS'],
  sara: ['Sara Khan', 'Visitor, future member', 'PWS · MWS'],
  employee: ['New employee', 'Al Noor employee joining by work email', 'MWS'],
};

// what is what: shown in the master and in each story that uses the concept
const CONCEPTS = {
  membership: { name: 'Membership tier', short: 'The member\'s card', what: 'The Fazaa card a member holds: Discount, Silver, Gold or Platinum. It sets the member\'s discount at every merchant.', who: 'Bought online, paid by the employer or given by an initiative', ex: 'Gold card, 12 months', story: 'W11' },
  custom: { name: 'Custom membership', short: 'A card made for a group', what: 'A membership defined for an entity or a group on top of the base tiers, with its own name, price and values.', who: 'Membership team defines it; Management approves', ex: 'Tatweer membership for one entity', story: 'W22' },
  campaign: { name: 'Campaign', short: 'A time-bound membership sale', what: 'Sells one membership from the catalogue for a limited time, at a set price, to the public or to selected entities, with its own join link and QR code.', who: 'Marketing creates it; Management and the Media team approve', ex: 'Summer 2027: Silver free for 12 months', story: 'W22' },
  initiative: { name: 'Initiative', short: 'A standing programme with rules', what: 'A membership programme for a group of people with eligibility rules. People apply; checks run and staff decide.', who: 'Membership team; Legal, Finance, Management and Media approve', ex: 'Free membership for resident families', story: 'W21' },
  event: { name: 'Event', short: 'A dated happening with tickets', what: 'Something that happens on a date at a place, with a programme, tickets per tier, a waiting list and scanning at the gate.', who: 'Marketing creates it; Management and Media approve', ex: 'Fazaa Family Day at Yas', story: 'W17' },
  promotion: { name: 'Promotion code', short: 'A discount code at payment', what: 'A code the member types at checkout to reduce the price of a membership, voucher or ticket, with a value, tiers, dates and a usage limit.', who: 'Marketing creates it and can pause it with a reason', ex: 'SUMMER25: 25% off', story: 'W19' },
  offer: { name: 'Offer', short: 'A merchant discount at the branch', what: 'A discount a merchant gives members at its branches; the member shows the card and pays the merchant directly.', who: 'Merchant creates it; Fazaa approves item by item, Media last', ex: 'Breakfast for two, 30% for Gold', story: 'W08' },
  voucher: { name: 'Voucher', short: 'A prepaid code bought from Fazaa', what: 'A code the member buys from Fazaa below face value and uses at the merchant; Fazaa pays the merchant per the voucher contract.', who: 'Merchant supplies the codes; Fazaa sells them', ex: 'AED 250 voucher for AED 150', story: 'W09' },
  deal: { name: 'Membership deal', short: 'Merchant values for a custom card', what: 'Extra values a merchant grants to a custom membership, negotiated by the KAM and signed as a contract addendum.', who: 'KAM negotiates; the merchant signs', ex: 'Extra 10% for Tatweer members', story: 'W22' },
  content: { name: 'Website content', short: 'Pages, news and banners', what: 'Pages, news, banners and pictures of the public website, edited and published by Marketing in the content system.', who: 'Writer drafts; publisher publishes', ex: 'News: Fazaa at GITEX', story: 'W19' },
};

// step: [shot, persona, app, title, action, result, opts]
const W = [];
const w = (o) => W.push(o);

// ============ A. Beneficial partners ============
w({ id: 'W01', area: 'Beneficial partners', name: 'Beneficial Entity Onboarding', tag: 'From a new entity to a signed agreement and an active partner',
  description: 'Fazaa\'s Key Account Manager registers a government or corporate entity, invites its admin, builds and shares the agreement (terms, prices per tier, quotation). The entity reviews and accepts it online; Finance, Legal and Management approve in one tracked route, and the entity goes live.',
  func: 'Government & Corporate Partnerships (Beneficial) · Finance · Legal · Management',
  pains: ['PP-ENT-01', 'PP-ENT-03', 'PP-ENT-04', 'PP-ENT-05', 'PP-ENT-06', 'PP-PRT-07', 'PP-PRT-16', 'PP2-02'],
  personas: ['khalid', 'noura', 'aisha', 'omar', 'saeed'], apps: ['FU', 'BPP'],
  input: 'Entity details (names in Arabic and English, type, employee count, emirate), admin email, entity documents and logo, agreement terms and prices per tier.',
  output: 'An active entity with a signed, versioned agreement; the partner admin signed in with two-factor; balance per tier visible to both sides.',
  inputs: ['Entity logo', 'Trade licence (sample)', 'Authorised signatory letter (sample)'],
  steps: [
    ['fu/g-signin', 'khalid', 'FU', 'Staff sign in once', 'Khalid opens Fazaa Unified and signs in with his Microsoft work account. No separate password: roles come from the directory.', 'Home opens with only what Khalid is allowed to see.'],
    ['fu/x-home', 'khalid', 'FU', 'What waits for me today', 'Every staff member\'s home lists the requests and agreements waiting for their step, with counters per stage (shown here for an administrator).', 'Nothing is followed up by email any more.'],
    ['fu/x-entities', 'khalid', 'FU', 'The entities pipeline', 'All entities in one pipeline: active, onboarding, renewal, agreement. Filters by KAM, type, emirate and end date.', 'Every entity has an owner and a stage.'],
    ['fu/e-new-entity', 'khalid', 'FU', 'Register the entity', 'Khalid enters the names, type and size, picks the owner and the admin email, and presses Create and invite.', 'The entity is created; its admin receives an invitation email.'],
    ['fu/d-entity', 'khalid', 'FU', 'The entity page', 'One page per entity: agreement, tabs for members, billing and requests, balance per tier and the full relationship history.', 'The required documents follow the entity type.'],
    ['fu/d-agreement-shared', 'khalid', 'FU', 'Build and share the agreement', 'Terms, prices per tier and quantities, quotation and comments are set in the agreement editor, then shared with the entity.', 'Version 1 is shared; the entity is notified.'],
    ['pp/a_invite', 'noura', 'BPP', 'Partner admin accepts the invitation', 'Noura opens the invitation link, sets her password and is guided to set up her authenticator app.', 'Her account is active with two-factor sign-in.'],
    ['pp/c_bpp_agreements', 'noura', 'BPP', 'Review and accept online', 'Noura reads the terms, quantities per tier and the quotation, discusses changes with Fazaa in the agreement conversation, then accepts.', 'No paper, no scanned signatures; every version is kept.'],
    ['fu/r-finance', 'aisha', 'FU', 'Finance and Legal review', 'Aisha opens Approvals: agreements, contracts and items waiting for Finance, each with its route. KAM, Finance and Legal approve in any order; Omar does the same for Legal.', 'Each decision is recorded with its comment.'],
    ['fu/r-final-decided', 'saeed', 'FU', 'Final approval and signature', 'Saeed sees only items that KAM, Finance and Legal all approved. Approving signs the agreement for Fazaa.', 'The agreement becomes active.'],
    ['fu/d-agreement-active', 'khalid', 'FU', 'The active agreement', 'Draft invoices are prepared from the agreement; a new version can be started at any time and keeps its history.', 'Agreement, invoices and balance stay connected.'],
    ['pp/b_dash', 'noura', 'BPP', 'The entity is live', 'Noura\'s dashboard shows what needs her action, the balance per tier, the agreement card and open requests.', 'The entity can now add its employees.'],
  ] });

w({ id: 'W02', area: 'Beneficial partners', name: 'Employee Members Bulk Upload', tag: 'From an Excel list to live digital cards on web and mobile',
  description: 'The entity uploads its employees with Fazaa\'s template. Every row is checked against the agreement before submission; Fazaa reviews and approves, members are created and matched to their UAE PASS identity, and each employee sees a live card on the website and the app.',
  func: 'Membership Operations · Government & Corporate Partnerships',
  pains: ['PP-ENT-08', 'PP-ENT-09', 'PP-ENT-10', 'PP-MEM-05', 'PP-MEM-06', 'PP-MEM-01', 'PP-MEM-02', 'PP-MEM-15'],
  personas: ['yousefd', 'mariam', 'ahmed', 'priya'], apps: ['BPP', 'FU', 'MWS', 'APP'],
  input: 'The members Excel template filled with employees (names, official email, tier, UAE PASS mobile, payer, descendants); optionally a change file (tier changes, cancellations).',
  output: 'Valid rows submitted and approved; members created with one profile each, matched by UAE PASS mobile; balance per tier updated; cards live.',
  inputs: ['Members upload file (filled template, with 2 rows that fail the checks on purpose)', 'Member changes file (filled template)'],
  steps: [
    ['pp/b_bpp_upload', 'yousefd', 'BPP', 'Download the template', 'The upload page explains what the agreement allows (tiers, payer, descendants) and offers the Excel template with drop-down lists built from that agreement.', 'Entities stop sending lists in their own formats.'],
    ['pp/crop_upload_stats', 'yousefd', 'BPP', 'Every row checked at once', 'Yousef drops the filled file. Rows, valid rows and errors are counted immediately.', 'Errors are found before anything reaches Fazaa.'],
    ['pp/crop_upload_rows', 'yousefd', 'BPP', 'Fix only what is wrong', 'Each refused row says why: a rule of the agreement or a format error. Valid rows can be submitted now.', 'No back-and-forth by email.'],
    ['pp/b_bpp_members', 'yousefd', 'BPP', 'Everyone the entity covers', 'The members list with tier, status and descendants; each member opens in a drawer for changes.', 'The entity sees its own members live.'],
    ['fu/x-requests', 'mariam', 'FU', 'Fazaa receives the request', 'Mariam sees the upload as a request with its type, status and entity.', 'One queue for every entity request.'],
    ['new:fu-task-member-list', 'mariam', 'FU', 'Review every uploaded person', 'The approval shows each uploaded row: names, contact, membership (special memberships by name), payer and the check result. Mariam approves the list.', 'Hours of manual checking are gone.'],
    ['fu/x-members', 'mariam', 'FU', 'Members are created', 'Members appear with tier, entity and UAE PASS link status.', 'The entity balance per tier is updated.'],
    ['fu/d-member', 'mariam', 'FU', 'One member, one profile', 'Identity, every membership, counts, membership actions and a full timeline of who did what.', 'One person, one record, across entities and self-paid.'],
    ['ws/mem-overview', 'ahmed', 'MWS', 'The employee signs in with UAE PASS', 'Ahmed signs in with UAE PASS; he is matched by his mobile and sees his card, details and savings.', 'No passwords and no welcome-message confusion.'],
    ['ws/mem-card', 'ahmed', 'MWS', 'A live digital card', 'The card shows name, number, tier and validity; merchants check it live.', 'A photo of a card is no longer proof.'],
    ['mobile:card', 'priya', 'APP', 'The same card in the app', 'In the Fazaa app the member\'s card flips to a QR code that the branch scans.', 'Web and app share one membership.'],
  ] });

w({ id: 'W03', area: 'Beneficial partners', name: 'Joining by Work Email', tag: 'Employees add themselves through an approved email domain',
  description: 'Instead of sending lists, an entity registers its email domain. Fazaa approves it; employees then join from the website with a one-time code sent to their work email, and are counted against the entity\'s balance.',
  func: 'Membership Operations · Government & Corporate Partnerships',
  pains: ['PP-ENT-11', 'PP-ENT-14', 'PP-MEM-03', 'PP-MEM-13'],
  personas: ['noura', 'mariam', 'employee'], apps: ['BPP', 'FU', 'PWS', 'MWS'],
  input: 'The entity\'s email domain (e.g. alnoor.example) and an employee\'s work email.',
  output: 'An approved domain; the employee becomes a member in minutes with a 6-digit code, without any list.',
  inputs: [],
  steps: [
    ['pp/b_bpp_domains', 'noura', 'BPP', 'Email domains', 'Noura sees the entity\'s domains with their status and how many employees joined through each.', 'Joining no longer waits for an Excel list.'],
    ['pp/b_domain_add', 'noura', 'BPP', 'Add a domain', 'She adds the domain and sends it to Fazaa for approval.', 'A request is created for Fazaa.'],
    ['fu/e-req-domain', 'mariam', 'FU', 'Fazaa approves the domain', 'Mariam sees the request with the entity\'s balance, adds a comment and approves.', 'The domain is active.'],
    ['ws/auth-join', 'employee', 'MWS', 'The employee joins', 'On the website the employee chooses «Join with my work email» and types the work address.', 'A 6-digit code is sent to that address.'],
    ['ws/auth-code', 'employee', 'MWS', 'Confirm with the code', 'The employee types the code (valid 10 minutes) and completes the profile.', 'The membership is created under the entity.'],
    ['pp/b_domain_suspend', 'noura', 'BPP', 'Stop a domain at any time', 'Stop actions are red, visible and always confirmed with a reason.', 'The entity stays in control of who joins.'],
  ] });

w({ id: 'W04', area: 'Beneficial partners', name: 'Entity Billing, Payment & Renewal', tag: 'Invoices, proofs, credit and renewal in one place',
  description: 'Invoices are issued from the agreement. The entity pays online or uploads a transfer proof against the invoice; Finance verifies it in Fazaa Unified. Before the end date, renewal reminders start and the renewal continues from the current agreement instead of a new cycle.',
  func: 'Finance · Government & Corporate Partnerships',
  pains: ['PP-FIN-06', 'PP-FIN-07', 'PP-FIN-04', 'PP-ENT-10', 'PP-ENT-12', 'PP-PRT-12'],
  personas: ['aisha', 'noura', 'khalid'], apps: ['FU', 'BPP'],
  input: 'An issued invoice; the bank transfer receipt (PDF or image).',
  output: 'The invoice marked paid after Finance verifies the proof; the entity\'s balance and credit updated; renewal started from the current agreement.',
  inputs: ['Bank transfer proof (sample PDF)'],
  steps: [
    ['fu/f-billing-invoices', 'aisha', 'FU', 'Invoices issued', 'Issued invoices with source, due date, amount and status: unpaid, overdue, paid.', 'Finance sees every entity\'s position in one place.'],
    ['pp/b_bpp_billing', 'noura', 'BPP', 'The entity sees what it owes', 'Owed amount, paid invoices, filters and status tabs; an overdue invoice stands out.', 'No more asking Fazaa by email.'],
    ['pp/b_proof_modal', 'noura', 'BPP', 'Send the transfer proof', 'On the invoice row Noura chooses «Pay», checks the number and amount and drops the transfer receipt.', 'The proof reaches Finance with the invoice attached.'],
    ['fu/d-billing-proofs', 'aisha', 'FU', 'Finance verifies', 'Every transfer receipt and online payment, with the invoice, for Finance to accept or return.', 'Collection is linked to the invoice.'],
    ['fu/f-billing-credit', 'aisha', 'FU', 'Credit limit', 'Credit limit and payment days per entity, with the history of changes.', 'Rules are visible, not in someone\'s inbox.'],
    ['fu/f-renewal-reminder', 'khalid', 'FU', 'Renewals coming', 'Renewals by urgency and days left; reminders are sent from here.', 'No agreement expires unnoticed.'],
    ['pp/b_bpp_agreements', 'noura', 'BPP', 'Start renewal from the agreement', 'Each version has its own tab; «Start renewal» continues from the current terms.', 'Renewal is not a brand-new cycle.'],
    ['pp/b_notifications', 'noura', 'BPP', 'Notifications and history', 'Every decision and reminder arrives as a notification that opens the right screen.', 'Both sides share one history.'],
  ] });

w({ id: 'W05', area: 'Beneficial partners', name: 'Partner Self-Service: Team, Profile & Requests', tag: 'Partners manage their own users, data and changes',
  description: 'A partner with both a Beneficial and a Merchant area manages its own team with least-privilege roles, keeps its profile and documents current, and asks for changes that Fazaa reviews with before/after values. Returned requests are corrected and resubmitted without starting over.',
  func: 'Partnerships (Beneficial and Merchant) · Partner Relations',
  pains: ['PP-PRT-15', 'PP-PRT-01', 'PP-PRT-04', 'PP-PRT-09', 'PP-ENT-02', 'PP2-02'],
  personas: ['dunes', 'noura', 'khalid'], apps: ['BPP', 'MPP', 'FU'],
  input: 'New user details and role; profile and document updates; a change request (e.g. discount per tier).',
  output: 'Users with the right permissions; an up-to-date profile; change requests decided with a full log.',
  inputs: ['Updated company logo', 'Trade licence renewal (sample)'],
  steps: [
    ['pp/x_home', 'dunes', 'BPP', 'One home for both areas', 'A partner that is both Beneficial and Merchant switches areas on one page, with «Needs your action» first.', 'One account, both relationships.'],
    ['pp/b_users', 'noura', 'BPP', 'Users', 'The partner admin sees every user, role and last sign-in.', 'Continuity when a coordinator leaves.'],
    ['pp/b_invite_user', 'noura', 'BPP', 'Invite a user', 'Invite by email and choose a role; the user sets a password and authenticator on first access.', 'No shared accounts.'],
    ['pp/b_roles', 'noura', 'BPP', 'Roles with least privilege', 'Custom roles such as Members officer or Branch cashier, built from permissions.', 'Each user sees only what they need.'],
    ['pp/b_settings_profile', 'noura', 'BPP', 'Profile and documents', 'Organisation, contacts, logo and documents per entity type with expiry dates; locked after activation unless Fazaa unlocks.', 'Partner data stays current.'],
    ['pp/m_discount_change_filled', 'dunes', 'MPP', 'Ask for a change', 'The merchant types the new discount for each tier and sends it to Fazaa.', 'A tracked request, not an email.'],
    ['fu/g-mreq-open', 'khalid', 'FU', 'Fazaa reviews with before and after', 'The KAM sees requested values per tier next to the current ones and decides.', 'Only the change is reviewed, not the whole contract.'],
    ['pp/m_request_drawer', 'dunes', 'MPP', 'The decision and its log', 'Type, status, what changes, the new values and the log; reply or correct.', 'Transparent for both sides.'],
    ['pp/b_resubmit', 'noura', 'BPP', 'Correct and resubmit', 'A returned request shows Fazaa\'s comment; the partner corrects and resubmits.', 'No restart of the whole cycle.'],
  ] });

// ============ B. Merchant partners ============
w({ id: 'W06', area: 'Merchant partners', name: 'Merchant Join Request', tag: 'From the public join form to an invited, active merchant',
  description: 'A business applies to become a Fazaa merchant on the public join form: company, contact, discounts per tier and optional vouchers. The KAM reviews the request in Fazaa Unified, approves it and invites the merchant, who completes brands and branches in the portal.',
  func: 'Merchant Partnerships · Business Development',
  pains: ['PP-PRT-05', 'PP-PRT-14', 'PP-PRT-16', 'PP-PRT-02', 'PP-PRT-03', 'PP-PRT-22', 'PP-PRT-21'],
  personas: ['oasis', 'khalid', 'lina', 'dunes'], apps: ['MPP', 'FU'],
  input: 'Company details, trade licence, logo, contact, discount per tier, optional voucher offer; branch list (Excel).',
  output: 'An approved join request with an owner; an invited merchant admin; brands and branches imported.',
  inputs: ['Company logo', 'Trade licence (sample)', 'Branches import file (filled template)'],
  steps: [
    ['pp/j_company', 'oasis', 'MPP', 'Join form: the company', 'The join form has four parts: company, contact, details and review. Here: names, licence, emirates and categories, expected volume, logo and description.', 'Only what is needed now is asked.'],
    ['pp/j_discount', 'oasis', 'MPP', 'Join form: discounts per tier', 'In the details part, the discount is mandatory and set per membership tier.', 'Discounts are data, not text.'],
    ['pp/j_voucher', 'oasis', 'MPP', 'Join form: optional vouchers', 'A merchant can also offer vouchers in the same request.', 'One form for offers and vouchers.'],
    ['fu/x-merchant-joins', 'khalid', 'FU', 'Join requests in Fazaa', 'Every request with its status and owner; new ones are assigned automatically.', 'Nobody loses a self-registered partner.'],
    ['fu/d-joinreq', 'khalid', 'FU', 'Review the request', 'Company, competitive information, account manager and decision on one page.', 'The decision and reason are kept.'],
    ['fu/x-merchants', 'khalid', 'FU', 'The merchant is created and invited', 'Merchants list with counters, filters and flags; «Invite a Merchant» sends the invitation.', 'Every merchant has a portal account.'],
    ['pp/d_mpp_setup', 'lina', 'MPP', 'Guided setup', 'The new merchant admin completes the setup steps before the contract.', 'Partners are not asked for everything at once.'],
    ['pp/m_mpp_brands', 'dunes', 'MPP', 'Brands and branches', 'Brand cards, discount per tier and branches (shown for an active merchant); branches can be imported from Excel.', 'Locations are correct and current.'],
  ] });

w({ id: 'W07', area: 'Merchant partners', name: 'Merchant Contract: Negotiate, Approve, Sign', tag: 'One digital contract with versions, comments and signatures',
  description: 'The KAM drafts the merchant contract from the standard clauses. The merchant reviews it in the portal, compares versions and negotiates discounts in the contract conversation. Finance, Legal and Management approve in one route, and the contract is signed by both sides.',
  func: 'Merchant Partnerships · Legal · Finance · Management',
  pains: ['PP-PRT-06', 'PP-PRT-07', 'PP-PRT-08', 'PP-PRT-09', 'PP-PRT-10', 'PP-PRT-11'],
  personas: ['khalid', 'dunes', 'aisha', 'omar', 'saeed'], apps: ['FU', 'MPP'],
  input: 'Merchant, contract terms from the standard clauses, discounts per brand and tier.',
  output: 'A signed contract version with its full history of comments and approvals.',
  inputs: [],
  steps: [
    ['fu/x-merchant-contracts', 'khalid', 'FU', 'Contracts at every stage', 'Counters for active, in approval, waiting for signature and shared; filters and review path.', 'No paper files.'],
    ['fu/e-mcontract-new', 'khalid', 'FU', 'New contract', 'Pick the merchant; the contract starts as a draft with today\'s standard terms.', 'Standard clauses come from the settings.'],
    ['fu/d-mcontract', 'khalid', 'FU', 'The contract', 'Versions and comments, summary, approvals, terms and discounts by brand.', 'Clear links between company, brand, contract and offer.'],
    ['pp/m_mpp_contract', 'dunes', 'MPP', 'The merchant reviews', 'Version picker, compare versions, progress, clauses and discounts per tier.', 'Everything negotiated in one place.'],
    ['pp/m_contract_compare', 'dunes', 'MPP', 'Compare versions', 'Changes between versions are highlighted side by side.', 'The version history is never lost.'],
    ['fu/e-mcontract-comments', 'khalid', 'FU', 'One conversation per contract', 'The partner\'s replies and Fazaa\'s comments in one thread; internal notes stay internal.', 'No email chains.'],
    ['fu/r-finance', 'aisha', 'FU', 'Approval route', 'Finance and Legal review in any order, with counters and route chips.', 'Legal sees only what needs Legal.'],
    ['fu/r-final-decided', 'saeed', 'FU', 'Final approval signs for Fazaa', 'Only what KAM, Finance and Legal approved reaches Management; approving signs.', 'The partner signs only an approved contract.'],
    ['pp/m_mpp_dashboard', 'dunes', 'MPP', 'Signed and active', 'The merchant\'s dashboard shows the active contract card next to its programme, offers and requests.', 'Ready for offers.'],
  ] });

w({ id: 'W08', area: 'Merchant partners', name: 'Offer Creation, Approval & Publishing', tag: 'From the merchant\'s editor to the website, item by item', concepts: ['offer'],
  description: 'The merchant\'s offers officer creates an offer in five guided steps with tiers, categories, locations and images, and sends it to Fazaa. Each offer item follows its own approval route; Marketing approves the design and publishes on a date. A returned item is fixed and resent without restarting the others.',
  func: 'Merchant Partnerships · Marketing · Legal · Finance',
  pains: ['PP-OFR-01', 'PP-OFR-02', 'PP-OFR-03', 'PP-PRT-04', 'PP-PRT-09', 'PP2-04'],
  personas: ['rania', 'khalid', 'aisha', 'reem', 'ahmed'], apps: ['MPP', 'FU', 'PWS', 'MWS'],
  input: 'Offer details, value per tier, branches, period, 2 to 5 images (JPEG).',
  output: 'A published offer on the website, each member seeing the value for their tier; a full route log per item.',
  inputs: ['Offer images (4 JPEG)'],
  steps: [
    ['pp/m_offers_menu', 'rania', 'MPP', 'My offers', 'New offer, counters, filters, status tabs and value by tier.', 'The merchant knows where every offer stands.'],
    ['pp/m_editor_step1', 'rania', 'MPP', 'Offer editor: the basics', 'The editor has five parts. First: title, category and type are chosen from lists, not typed in the description.', 'Attributes are searchable data.'],
    ['pp/m_tiers_b_c', 'rania', 'MPP', 'Offer editor: tiers and values', 'Choosing a tier ticks every higher tier; a value per tier.', 'Members see the right value for their tier.'],
    ['pp/m_editor_step5', 'rania', 'MPP', 'Offer editor: images, then send', 'Last part: two to five images and the change rule, then Send to Fazaa.', 'One submission, tracked per item.'],
    ['new:mpp-offer-media', 'rania', 'MPP', 'Media design and live preview', 'The merchant adds the design files for the website card, the page banner and the app card; sizes are checked and a live preview shows the result.', 'Members see a designed offer, not a raw photo.'],
    ['fu/x-offers', 'khalid', 'FU', 'Offer review in Fazaa', 'All offers with counters: in approval, designs, to publish, published.', 'Approval steps and owners are defined.'],
    ['fu/r-finance-open', 'aisha', 'FU', 'Route per item', 'Each item shows its route; Finance reads the checks and the images, then decides.', 'One item does not block another.'],
    ['new:fu-media-task-offer', 'reem', 'FU', 'Media team: the final approval', 'After KAM, Finance, Legal and Management, the Media team reviews the design and its preview, then approves and publishes now or on a date, or returns the design.', 'Nothing reaches the website or the app without Media.'],
    ['pp/m_offer_returned', 'rania', 'MPP', 'A returned item', 'The comment says what to fix; edit or clone, then resend only that item.', 'No restart of the whole cycle.'],
    ['ws/pub-offers', 'ahmed', 'PWS', 'On the website', 'Offers by category, filters, near me and sorting; members see their own rates.', 'Live from Fazaa Unified, no re-typing.'],
    ['ws/pub-offer-detail-visitor', 'ahmed', 'PWS', 'Offer details', 'Gallery, partner, discount by membership, how to use it and sharing.', 'The same offer in the app and the website.'],
  ] });

w({ id: 'W09', area: 'Merchant partners', name: 'Vouchers: Codes, Inventory, Sale & Reconciliation', tag: 'One set of numbers from the supplier\'s codes to the member\'s purchase', concepts: ['voucher'],
  description: 'Voucher contracts and items are approved like offers. Fazaa sends the merchant a batch request; the merchant uploads codes with the template; codes enter one central inventory with low-stock alerts. Members buy and pay online and receive their codes; the reconciliation shows contracted, delivered, sold, used and paid in one view.',
  func: 'Vouchers & Tickets · Finance · Merchant Partnerships',
  pains: ['PP-VCH-01', 'PP-VCH-02', 'PP-VCH-03', 'PP-VCH-04', 'PP-VCH-05', 'PP-VCH-06', 'PP-VCH-07', 'PP-VCH-09'],
  personas: ['dunes', 'khalid', 'aisha', 'ahmed'], apps: ['MPP', 'FU', 'MWS'],
  input: 'Voucher contract and items; codes Excel (code, expiry, PIN); member payment card.',
  output: 'Codes in inventory with traceability to the batch and the member; paid orders with codes; reconciliation and merchant payments that match.',
  inputs: ['Voucher codes upload file (filled template, 50 codes)'],
  steps: [
    ['pp/m_voucher_page', 'dunes', 'MPP', 'Voucher contract and items', 'Status, purchase plan, contract value and the route per item.', 'Full contract details in the system.'],
    ['fu/x-vouchers', 'khalid', 'FU', 'Voucher contracts in Fazaa', 'All voucher contracts with items, value, payment plan and status.', 'One view for Partnerships and Finance.'],
    ['fu/x-batch-requests', 'khalid', 'FU', 'Ask the merchant for codes', 'A batch request with a system reference replaces free-typed batch names.', 'Every code has a known origin.'],
    ['pp/m_batch_upload', 'dunes', 'MPP', 'Upload the codes', 'The merchant downloads the template, fills the codes and drops the file; every row is checked.', 'No more Excel by email.'],
    ['pp/m_mpp_inventory', 'dunes', 'MPP', 'One inventory', 'One set of numbers, low-stock alerts, filters and batches.', 'Stock matches for everyone.'],
    ['ws/pub-vouchers', 'ahmed', 'PWS', 'Vouchers on the website', 'Vouchers and events, featured partners and all vouchers.', 'Live stock.'],
    ['ws/flow-result', 'ahmed', 'MWS', 'Paid: the codes are ready', 'After payment the member sees the saving, the codes and the receipt.', 'No paid order without codes.'],
    ['ws/mem-view-code', 'ahmed', 'MWS', 'View code', 'Codes stay in the member\'s vouchers, shown only to the member.', 'Traceable to the member and the order.'],
    ['fu/f-inventory-recon', 'aisha', 'FU', 'Reconciliation', 'For a date: contracted, delivered, sold, used, received value, paid and balance.', 'No hand-built Excel report.'],
    ['fu/x-merchant-payments', 'aisha', 'FU', 'Paying the merchant', 'Totals, instalments and the merchant\'s invoice per payment.', 'Payments follow the purchase plan.'],
    ['pp/m_mpp_payments', 'dunes', 'MPP', 'The merchant sees its payments', 'Paid, coming and overdue instalments; upload the invoice.', 'Transparent for both sides.'],
  ] });

w({ id: 'W10', area: 'Merchant partners', name: 'Using an Offer at the Branch & Partner API', tag: 'Live membership check, recorded redemption and measured savings', concepts: ['offer'],
  description: 'At the counter, the cashier checks the member\'s card or QR live, picks the offer for the member\'s tier and records the bill: the saving is recorded for the member and the merchant. Merchants with their own systems request an API key and do the same from their point of sale.',
  func: 'Merchant Partnerships · Member Experience · IT Integration',
  pains: ['PP-OFR-05', 'PP-OFR-06', 'PP-OFR-07', 'PP-OFR-09', 'PP-PRT-19', 'PP2-05'],
  personas: ['priya', 'arjun', 'dunes', 'khalid'], apps: ['APP', 'MPP', 'MWS', 'FU', 'API'],
  input: 'Member card or QR (or a 6-digit PIN); branch; bill amount; for the API, an integration request.',
  output: 'A verified, recorded redemption with the saving; member and merchant dashboards updated; an approved API key with logged calls.',
  inputs: ['Purchase receipt (sample image, for receipt upload)'],
  steps: [
    ['mobile:qr', 'priya', 'APP', 'The member shows the QR', 'Priya opens her card in the app and shows the QR code.', 'A live check, not a photo.'],
    ['pp/m_cashier_bill', 'arjun', 'MPP', 'Verify & redeem', 'Arjun scans or types the card number, sees the live result and the offers for the tier, and types the bill.', 'Membership is verified live at the counter.'],
    ['pp/m_cashier_saved', 'arjun', 'MPP', 'The use and the saving are recorded', 'The redemption is saved with the saving amount.', 'Fazaa knows the discount was applied.'],
    ['ws/mem-savings', 'priya', 'MWS', 'The member sees the saving', 'Savings by month and by partner.', 'Savings are measured, not estimated.'],
    ['ws/mem-receipt', 'priya', 'MWS', 'Or upload a receipt', 'When a branch did not record it, the member uploads the receipt.', 'Every channel leads to the same record.'],
    ['fu/x-receipts', 'khalid', 'FU', 'Receipts checked', 'Receipts in review, failed checks, accept or reject.', 'Quality control on savings.'],
    ['pp/m_mpp_dashboard', 'dunes', 'MPP', 'The merchant\'s programme', 'Uses, savings given, contract, low stock and open requests.', 'Merchants see their value.'],
    ['pp/m_settings_integration', 'dunes', 'MPP', 'Request API access', 'The merchant requests an API key and says what it will be used for.', 'No email between Business and IT.'],
    ['fu/x-integration-requests', 'khalid', 'FU', 'Fazaa approves the key', 'Integration requests with usage; the key can be rotated or revoked.', 'Every call is logged per key.'],
  ] });

// ============ C. Members ============
w({ id: 'W11', area: 'Members', name: 'Buying a Membership Online', tag: 'From visitor to member in a few minutes', concepts: ['membership'],
  description: 'A visitor explores the website, signs in with UAE PASS and, having no membership, buys an individual membership: choose the tier and duration, pay online, and receive the card immediately. Fazaa sees the paid order and the new member profile.',
  func: 'Membership Sales · Member Experience · Finance',
  pains: ['PP-MEM-13', 'PP-MEM-01', 'PP-MEM-12', 'PP-FIN-03', 'PP-FIN-02'],
  personas: ['sara', 'mariam'], apps: ['PWS', 'MWS', 'FU'],
  input: 'UAE PASS identity; tier and duration; payment card.',
  output: 'A paid order and an active membership with a digital card; the member profile in Fazaa Unified.',
  inputs: [],
  steps: [
    ['ws/pub-home', 'sara', 'PWS', 'Everything Fazaa in one place', 'Menu, search, language and theme, sign in, the hero and the tier switch.', 'One website for all services.'],
    ['ws/pub-membership', 'sara', 'PWS', 'Membership plans', 'Tiers, prices and benefits.', 'Clear choice before signing in.'],
    ['ws/auth-sign-in', 'sara', 'MWS', 'Sign in with UAE PASS', 'Sara signs in with UAE PASS; no password to create.', 'Identity verified once.'],
    ['ws/sara-no-membership', 'sara', 'MWS', 'No membership yet', 'The member area explains how to join.', 'A guided start.'],
    ['ws/sara-individual', 'sara', 'MWS', 'Get a card as an individual', 'Sara picks the tier and duration.', 'Prices come from the settings.'],
    ['ws/flow-cart', 'sara', 'MWS', 'The cart', 'One cart and checkout for memberships, vouchers and tickets (shown here with a voucher), with promo code and total.', 'One cart for memberships, vouchers and tickets.'],
    ['ws/flow-method', 'sara', 'MWS', 'Payment method', 'Card or other methods.', 'Payment and order are linked.'],
    ['ws/mem-card', 'sara', 'MWS', 'The card is ready', 'Right after payment the digital card is active in the member area (an existing member\'s card is shown).', 'Under a minute from payment to card.'],
    ['fu/x-orders', 'mariam', 'FU', 'Fazaa sees the order', 'Orders paid today and this month, awaiting payment and refunds.', 'Sales and collection match.'],
  ] });

w({ id: 'W12', area: 'Members', name: 'Renew, Upgrade, Family & Employer Change', tag: 'Member self-service for the life of a membership', concepts: ['membership'],
  description: 'Members renew an expired membership, upgrade their tier with a clear price difference, add family members who see only their own membership, switch between memberships from two employers, and move their membership when they change employer.',
  func: 'Membership Operations · Member Experience',
  pains: ['PP-ENT-13', 'PP-MEM-09', 'PP-MEM-14', 'PP-MEM-10', 'PP-MEM-01'],
  personas: ['fatima', 'ahmed', 'mariam'], apps: ['MWS', 'FU'],
  input: 'An expired or active membership; family member details; new employer.',
  output: 'Renewed or upgraded membership paid online; dependants added; history kept on the member profile.',
  inputs: [],
  steps: [
    ['ws/fatima-memberships', 'fatima', 'MWS', 'An expired membership', 'Fatima sees her self-paid Silver membership as expired with Renew and pay.', 'Renewal is one click away.'],
    ['ws/mem-renew', 'fatima', 'MWS', 'Renew', 'Choose the duration and pay.', 'No call centre needed.'],
    ['ws/upg-step1', 'ahmed', 'MWS', 'Upgrade the tier', 'Every upgrade button opens the same steps with the price difference.', 'Upgrade rules are clear.'],
    ['ws/mem-memberships', 'ahmed', 'MWS', 'Several memberships, one person', 'All memberships in one profile: the employer\'s, a self-paid one and family dependants such as Ahmed\'s son Rashid. Choose which one to use; each dependant sees only their own.', 'One person, one profile; family access without sharing the owner\'s data.'],
    ['ws/mem-employer', 'ahmed', 'MWS', 'Change of employer', 'The member asks to move the membership to the new employer.', 'No re-registration.'],
    ['fu/d-member', 'mariam', 'FU', 'Everything on the member timeline', 'Renewals, tier changes and who did what and when.', 'Customer service sees the full history.'],
  ] });

w({ id: 'W13', area: 'Members', name: 'The Fazaa Mobile App', tag: 'The redesigned member app on iPhone and Android',
  description: 'The member downloads the app, chooses a language, signs in with UAE PASS on a limited number of devices, and finds the card with QR, savings, offers, vouchers, Stores, Cars, Events, Amakin and Ask Fazaa, in Arabic and English, light and dark.',
  func: 'Member Experience · Digital Channels',
  pains: ['PP2-01', 'PP2-07', 'PP-OFR-05', 'PP-MEM-01', 'PP-MKT-02', 'PP-MEM-20'],
  personas: ['priya'], apps: ['APP'],
  input: 'The app on the phone; UAE PASS.',
  output: 'A signed-in member on an approved device with every service in one app.',
  inputs: [],
  mobile: true,
  steps: [] });

w({ id: 'W14', area: 'Members', name: 'Fazaa Stores: Order & Refund', tag: 'Groceries at member prices, with a two-step refund',
  description: 'A member shops in Fazaa Stores, checks out with delivery, and follows the order. When a refund is needed, Support and Finance approve it in two steps in Fazaa Unified.',
  func: 'E-commerce · Customer Support · Finance',
  pains: ['PP-FIN-03', 'PP-VCH-10', 'PP-CS-02', 'PP-MEM-20'],
  personas: ['ahmed', 'layla', 'aisha'], apps: ['PWS', 'MWS', 'FU'],
  input: 'Products, delivery address, payment card.',
  output: 'A paid order visible to the member and to Fazaa; refunds approved by two people.',
  inputs: [],
  steps: [
    ['ws/sto-home', 'ahmed', 'PWS', 'Fazaa Stores', 'Delivery address, product search, cart, deals and categories.', 'Member prices in one place.'],
    ['ws/sto-category', 'ahmed', 'PWS', 'Browse a category', 'Products with member prices and stock.', 'Simple shopping.'],
    ['ws/sto-product', 'ahmed', 'PWS', 'Product', 'Pictures, price, quantity and add to cart.', ''],
    ['ws/sto-cart', 'ahmed', 'MWS', 'Cart', 'Items, saving and total.', ''],
    ['ws/sto-checkout', 'ahmed', 'MWS', 'Check out', 'Delivery slot, address and payment.', 'Paid online.'],
    ['ws/sto-order', 'ahmed', 'MWS', 'Order placed', 'The order with its status and items.', 'The member follows the order.'],
    ['fu/x-orders', 'layla', 'FU', 'Orders in Fazaa', 'Every order with payment status.', 'One view for Support and Finance.'],
    ['fu/f-refunds', 'aisha', 'FU', 'Refund in two steps', 'Support or Membership approves first, then Finance records the bank transfer.', 'No manual hand-offs.'],
  ] });

w({ id: 'W15', area: 'Members', name: 'Fazaa Amakin: Book a Stay', tag: 'Hotels and holiday homes at member rates',
  description: 'A member searches stays by destination, dates and guests, opens a place, books and pays, and finds the booking under My trips, without re-entering personal data.',
  func: 'Travel & Leisure · Member Experience',
  pains: ['PP-MKT-06', 'PP-MEM-20', 'PP-RPT-06'],
  personas: ['ahmed'], apps: ['PWS', 'MWS', 'APP'],
  input: 'Destination, dates, guests; payment card.',
  output: 'A confirmed booking under My trips.',
  inputs: [],
  steps: [
    ['ws/amk-home', 'ahmed', 'PWS', 'Find a stay', 'Where to, dates, guests and rooms, then search.', 'Member rates.'],
    ['ws/amk-results', 'ahmed', 'PWS', 'Results', 'Places with rating, price and member deal.', ''],
    ['ws/amk-place', 'ahmed', 'PWS', 'The place', 'Pictures, rooms, facilities and price.', ''],
    ['ws/amk-book', 'ahmed', 'MWS', 'Review and pay', 'Guest details come from the member profile; the member rate is applied and the member pays securely.', 'No re-entering data.'],
    ['ws/amk-booked', 'ahmed', 'MWS', 'Booked', 'Confirmation with the booking reference.', ''],
    ['ws/amk-trips', 'ahmed', 'MWS', 'My trips', 'All bookings in the member area.', 'Usage can be measured.'],
    ['mobile:amakin', 'ahmed', 'APP', 'Also in the app', 'The same service from the app.', ''],
  ] });

w({ id: 'W16', area: 'Members', name: 'Fazaa Cars: Lease Request to Contract', tag: 'Digital car requests connected to the Cars system',
  description: 'A member browses lease, used and daily cars, requests a car and uploads documents. The Cars officer reviews the request, approves it, and the contract with its instalments appears in Fazaa Unified and in the member\'s area.',
  func: 'Fazaa Cars · Finance · Member Experience',
  pains: ['PP-CAR-05', 'PP-CAR-06', 'PP-CAR-09', 'PP-CAR-10', 'PP-CAR-12', 'PP-CAR-13', 'PP-CAR-03'],
  personas: ['priya', 'hamad'], apps: ['PWS', 'MWS', 'FU', 'CARS', 'APP'],
  input: 'Chosen car; salary certificate and driving licence (documents).',
  output: 'An approved request and an active contract with instalments, visible to the member.',
  inputs: ['Salary certificate (sample PDF)', 'Driving licence copy (sample PDF)'],
  steps: [
    ['ws/cars-lease', 'priya', 'PWS', 'Lease, used and daily cars', 'Three kinds, search, filters and car cards.', 'No phone call or office visit.'],
    ['ws/cars-detail', 'priya', 'PWS', 'Car details', 'Pictures, specifications and monthly price.', ''],
    ['ws/cars-request-car', 'priya', 'MWS', 'Request the car', 'Duration, start date and documents.', 'Documents uploaded once.'],
    ['ws/cars-my-requests', 'priya', 'MWS', 'My car requests', 'Status of every request.', 'The member follows it online.'],
    ['fu/x-cars', 'hamad', 'FU', 'Cars requests in Fazaa', 'Waiting, documents needed, approved, cars available.', 'No re-keying from paper.'],
    ['fu/e-cars-req', 'hamad', 'FU', 'Review the request', 'Documents, checks and decision.', 'Approval reaches the Cars team at once.'],
    ['fu/e-cars-vehicles', 'hamad', 'FU', 'Vehicle stock', 'Available, reserved, in maintenance, sold.', 'Status updated in one place.'],
    ['fu/e-cars-contracts', 'hamad', 'FU', 'Contract and instalments', 'Contract number, plate, monthly amount and instalments.', 'Instalments visible, not only in Finance.'],
    ['ws/cars-my-cars', 'priya', 'MWS', 'My car', 'The member sees the contract and instalments.', ''],
    ['ws/cars-used', 'priya', 'PWS', 'Used cars for sale', 'Used cars listed with request to buy.', 'More than an advertisement.'],
  ] });

w({ id: 'W17', area: 'Members', name: 'Events & Gate Admission', tag: 'From an approved event to a scanned ticket at the gate', concepts: ['event'],
  description: 'Marketing creates an event with ticket types; it is approved and published. Members get tickets on the website or app, and the gate officer admits them by scanning.',
  func: 'Events · Marketing',
  pains: ['PP-VCH-08', 'PP-MKT-04', 'PP-CS-04', 'PP-MEM-07', 'PP-MEM-20'],
  personas: ['noor', 'ahmed', 'yousefg'], apps: ['FU', 'PWS', 'MWS', 'APP'],
  input: 'Event details and ticket types; a member\'s ticket order.',
  output: 'A published event, issued tickets and admissions recorded at the gate.',
  inputs: ['Event banner image'],
  steps: [
    ['fu/x-events', 'noor', 'FU', 'Events', 'Upcoming, on sale, tickets sold, waiting list, waiting for approval.', 'Every ticket accounted for, free ones too.'],
    ['fu/n-event-new', 'noor', 'FU', 'New event', 'Details, programme and ticket types with prices and quantities.', ''],
    ['fu/d-event', 'noor', 'FU', 'Approve and publish', 'Approve or return; tabs for tickets, waiting list and complimentary tickets.', 'Free tickets are recorded.'],
    ['ws/pub-events', 'ahmed', 'PWS', 'Events on the website', 'Upcoming and past events with filters.', ''],
    ['ws/mem-event-detail', 'ahmed', 'MWS', 'Get tickets', 'Date, facts, programme and ticket choice.', ''],
    ['fu/f-gate-sel', 'yousefg', 'FU', 'At the gate', 'Choose the event, scan or type the ticket, admit or refuse.', 'No manual ID typing.'],
  ] });

w({ id: 'W18', area: 'Members', name: 'Ask Fazaa & Support Tickets', tag: 'From a question to a resolved ticket with SLA',
  description: 'A member asks Ask Fazaa for help; when needed, a support ticket is opened with attachments. Support handles it in Fazaa Unified with SLA, assignment, internal notes and escalation; the member follows every reply and rates the resolution.',
  func: 'Customer Service',
  pains: ['PP-CS-01', 'PP-CS-02', 'PP-CS-03'],
  personas: ['ahmed', 'layla'], apps: ['MWS', 'APP', 'FU'],
  input: 'Member question; ticket subject, description and attachment.',
  output: 'A resolved ticket with full history, SLA tracked, visible to Legal and Finance when escalated.',
  inputs: ['Ticket attachment (sample screenshot)'],
  steps: [
    ['ws/ask-panel', 'ahmed', 'MWS', 'Ask Fazaa', 'The assistant answers common questions and links to offers, tickets and the card.', 'Fewer calls.'],
    ['ws/ask-agent', 'ahmed', 'MWS', 'Talk to an agent', 'When needed, the conversation goes to a person.', ''],
    ['ws/mem-new-ticket', 'ahmed', 'MWS', 'Open a ticket', 'Subject, category, description and attachments.', 'One channel with an owner.'],
    ['fu/x-tickets', 'layla', 'FU', 'Tickets in Fazaa', 'Counters, filters, status tabs, owner and SLA.', 'Timers and closure rules.'],
    ['fu/d-ticket', 'layla', 'FU', 'Handle the ticket', 'Conversation, internal note, reply, assignment, escalate or resolve, refunds.', 'Escalations keep the full history.'],
    ['ws/mem-ticket', 'ahmed', 'MWS', 'The member follows it', 'Conversation, replies with attachments, details and status steps.', 'Transparent to the member.'],
    ['ws/mem-notifications', 'ahmed', 'MWS', 'Notifications', 'Every update arrives as a notification.', ''],
  ] });

// ============ D. Fazaa operations ============
w({ id: 'W19', area: 'Fazaa operations', name: 'Website Content & Promotion Codes', tag: 'Marketing publishes content and discount codes without IT', concepts: ['promotion', 'content'],
  description: 'Content staff sign in to the content system with their Fazaa account, edit the home page blocks, news and pictures, and a publisher publishes. Marketing runs promotion codes and campaigns, and can pause them with a reason.',
  func: 'Marketing & Communications',
  pains: ['PP-MKT-01', 'PP-MKT-04', 'PP-OFR-12', 'PP-IT-06'],
  personas: ['noor', 'saeed'], apps: ['CMS', 'PWS', 'FU'],
  input: 'News text and picture; promotion code value, scope and dates.',
  output: 'Published content on the website; an active (or paused) promotion code with its usage.',
  inputs: ['News picture', 'News article text (EN/AR)'],
  steps: [
    ['fu/cms-login', 'noor', 'CMS', 'Sign in with the Fazaa account', 'The content system uses the same staff sign-in and roles.', 'Writer and publisher roles.'],
    ['ws/cms-home', 'noor', 'CMS', 'Pages built from blocks', 'Content tree, home blocks, dynamic blocks; save, publish, view.', 'Marketing edits without IT.'],
    ['fu/cms-edit', 'noor', 'CMS', 'Edit the home page', 'Blocks of the website home with Arabic and English.', ''],
    ['fu/cms-media-site', 'noor', 'CMS', 'Pictures', 'Media folders with real pictures and stable links.', ''],
    ['ws/pub-news', 'noor', 'PWS', 'Published on the website', 'News and pages appear on the website immediately.', ''],
    ['fu/x-promotions', 'noor', 'FU', 'Promotion codes', 'Code, value, what it applies to, tiers, dates and uses.', ''],
    ['fu/e-promo-new', 'noor', 'FU', 'New promotion', 'Value, scope, tiers and dates.', ''],
    ['fu/n-promo-pause', 'noor', 'FU', 'Pause with a reason', 'Stopping a live code is red and always confirmed with a reason.', 'Every change is logged.'],
  ] });

w({ id: 'W20', area: 'Fazaa operations', name: 'Governance: Staff, Settings, Audit & Look', tag: 'Who can do what, the rules behind it, and every change logged',
  description: 'Staff roles come from the identity provider. Lists and policy values (prices, categories, rules) live in Settings with versions, so a change applies to new records only and is always logged. Every screen works in Arabic and English, light and dark, with notifications to each role.',
  func: 'IT · Configuration Management · Management',
  pains: ['PP-IT-06', 'PP-IT-05', 'PP-RPT-01', 'PP-PRT-21', 'PP-COR-03'],
  personas: ['huda', 'mariam'], apps: ['FU'],
  input: 'Staff roles in the directory; a new policy value (e.g. membership price).',
  output: 'Correct access per role; a versioned setting with before/after and reason in the history.',
  inputs: [],
  steps: [
    ['fu/x-home', 'huda', 'FU', 'Home per role', 'Counters and queues for the signed-in role.', 'Management sees progress without asking.'],
    ['new:fu-staff-roles', 'huda', 'FU', 'Staff and roles', 'Staff and their roles come from the identity provider, including the Media team and the Workflow designer; FU shows who holds what.', 'Access is managed in one place.'],
    ['new:fu-workflows', 'huda', 'FU', 'Approval flows', 'Every approval route is a versioned flow. Workflow designers and the Super Admin open them in the flow designer to change steps.', 'Routes change without a new release.'],
    ['fu/x-settings', 'mariam', 'FU', 'Settings: lists', 'Version, rule, counters, add item, used by, edit or retire.', 'No hard-coded lists.'],
    ['fu/d-settings-ben', 'mariam', 'FU', 'Policy values', 'Default agreement terms: prices per tier, terms and descendants.', 'Rules are data.'],
    ['fu/n-set-mem', 'mariam', 'FU', 'Members and website values', 'Membership prices for 3, 6 and 12 months per tier.', ''],
    ['fu/n-set-hist-acc', 'mariam', 'FU', 'History', 'Every change with version, date, before and after, by whom and why.', 'Who changed what and when.'],
    ['fu/n-set-retire', 'mariam', 'FU', 'Retire, never break', 'Retiring hides an item for new records only.', 'Old records keep their values.'],
    ['fu/f-notifs', 'huda', 'FU', 'Notifications', 'Everything addressed to the role, with filters.', ''],
    ['fu/f-home-ar', 'huda', 'FU', 'Arabic, right to left', 'Every screen mirrored in Arabic.', 'Arabic lists and numbering work.'],
    ['fu/f-home-dark', 'huda', 'FU', 'Dark mode', 'Same layout and colours of meaning.', ''],
  ] });

w({ id: 'W21', area: 'Members', name: 'Initiatives: Special Membership Programmes', tag: 'A standing programme with eligibility rules, applications and checks', concepts: ['initiative'],
  description: 'Fazaa runs initiatives: standing membership programmes for a group of people, such as free membership for resident families or senior citizens. An initiative has its own eligibility rules, card and registration link. People apply on the website or app; automatic checks run and staff decide the rest.',
  func: 'Membership · Social programmes',
  pains: ['PP-MEM-07', 'PP-MEM-20', 'PP-MKT-04'],
  personas: ['mariam', 'sara'], apps: ['FU', 'PWS', 'MWS'],
  input: 'The initiative\'s rules, card and approval route; an applicant\'s details and documents.',
  output: 'An approved initiative with its registration link; applications checked and decided; approved applicants get the initiative\'s membership.',
  inputs: [],
  steps: [
    ['fu/x-initiatives', 'mariam', 'FU', 'Initiatives', 'Initiatives with applications and approvals.', ''],
    ['fu/d-initiative', 'mariam', 'FU', 'An initiative', 'Free membership for resident families, approved by Legal, Finance and Management.', 'Clear rules.'],
    ['ws/pub-family', 'sara', 'PWS', 'Apply on the website', 'Fazaa for families: who can apply and how.', ''],
    ['fu/f-initiative-apps', 'mariam', 'FU', 'Applications checked', 'Failed checks are flagged for staff to review.', 'No backlog of manual links.'],
  ] });

w({ id: 'W22', area: 'Members', name: 'Membership Campaigns & Custom Memberships', tag: 'A time-bound membership sale with its own link and QR code', concepts: ['campaign', 'custom', 'deal'],
  description: 'Besides the base tiers, Fazaa defines custom memberships for an entity or a group. A campaign sells one membership from the catalogue for a limited time, at a set price, to the public or to selected entities, with its own join link and QR code. Merchants can grant extra values to a custom membership through a membership deal.',
  func: 'Membership sales · Marketing',
  pains: ['PP-MEM-01', 'PP-MKT-02', 'PP-MKT-04', 'PP-ENT-03'],
  personas: ['mariam', 'noor', 'sara'], apps: ['FU', 'PWS', 'MWS'],
  input: 'A custom membership in the catalogue; the campaign\'s dates, price, target entities and channels.',
  output: 'An approved campaign with its join link and QR code; members who joined through it are counted per campaign.',
  inputs: [],
  steps: [
    ['new:fu-memberships', 'mariam', 'FU', 'The membership catalogue', 'The four base tiers are locked; custom memberships are added for a group on top of a base level, with their own price and values.', 'Special memberships are defined once, with rules.'],
    ['new:fu-membership-deals', 'mariam', 'FU', 'Membership deals', 'Merchants grant extra values to a custom membership; each deal is negotiated and signed as a contract addendum.', 'A custom card has real merchant value.'],
    ['new:fu-campaigns', 'noor', 'FU', 'Campaigns', 'Every campaign with its target, membership, price, dates, channels and joins against its limit.', 'Each campaign is measured on its own.'],
    ['new:fu-campaign-editor', 'noor', 'FU', 'A new campaign for chosen entities', 'Noor names the campaign, targets selected entities with a searchable picker (filter by type or emirate), and picks one membership, price, dates and channels.', 'Works for three entities or three hundred.'],
    ['new:fu-media-task-campaign', 'reem', 'FU', 'Media team approval', 'After Marketing and Management, the Media team checks the design files and the live preview for the website and the app, then approves or returns.', 'Every published campaign is designed and checked.'],
    ['new:fu-campaign-live', 'noor', 'FU', 'Link and QR code', 'A live campaign has its own link and QR code per channel; joins are counted per channel.', 'Posters and messages lead straight to joining.'],
    ['new:ws-campaign-join', 'sara', 'PWS', 'The campaign page', 'The link or QR code opens the campaign page with its membership, price and term; the visitor joins with UAE PASS.', 'From a poster to a member in a few taps.'],
  ] });

// ============ story edits: step order, mobile steps, moved steps ============
const byOld = (id) => W.find((x) => x.id === id);
const idx = (w, key) => { const i = w.steps.findIndex((st) => st[0] === key); if (i < 0) throw new Error(w.id + ' has no ' + key); return i; };
const take = (w, key) => w.steps.splice(idx(w, key), 1)[0];
const putAfter = (w, key, ...st) => w.steps.splice(idx(w, key) + 1, 0, ...st);
const addApp = (w, a) => { if (!w.apps.includes(a)) w.apps.push(a); };
const addPersona = (w, p) => { if (!w.personas.includes(p)) w.personas.push(p); };

// W02: the entity sees its members after Fazaa approved them
{ const w = byOld('W02'); const st = take(w, 'pp/b_bpp_members'); st[3] = 'The entity sees its members'; st[4] = 'Back in the portal, the members list shows the new employees with tier, status and descendants; each member opens in a drawer for changes.'; putAfter(w, 'fu/d-member', st); }
// W07: negotiate in the conversation, then compare the new version; the membership deal comes after signature
{ const w = byOld('W07'); const st = take(w, 'fu/e-mcontract-comments'); putAfter(w, 'pp/m_mpp_contract', st);
  const f = w.steps[idx(w, 'fu/r-final-decided')]; f[4] = 'Only what KAM, Finance and Legal approved reaches Management. Then both sides sign with UAE PASS: the merchant\'s signatory first, then Fazaa Management (see foundation F3).'; f[5] = 'A contract signed by both sides, with every version kept.'; }
// W08: the offer in the app too
{ const w = byOld('W08'); w.steps.push(['mobile:offer-detail', 'priya', 'APP', 'The same offer in the app', 'In the Fazaa app the member sees the offer with its designed card, the discount for each card, validity and branches, and how to redeem.', 'One offer, published once, on every channel.']); addApp(w, 'APP'); addPersona(w, 'priya'); }
// W09: vouchers in the app
{ const w = byOld('W09'); putAfter(w, 'ws/mem-view-code', ['mobile:voucher-detail', 'priya', 'APP', 'Vouchers in the app', 'The same vouchers in the app: value, member price, quantity limit, validity and stock; bought codes are kept under My vouchers.', 'Buy on the website or in the app, from the same stock.']); addApp(w, 'APP'); addPersona(w, 'priya'); }
// W11: joining from the app
{ const w = byOld('W11'); putAfter(w, 'ws/mem-card', ['mobile:join-choose', 'sara', 'APP', 'Or join from the app', 'In the app the visitor chooses the card and duration in three short steps and signs in with UAE PASS to pay.', 'The same prices and steps on the website and the app.']); addApp(w, 'APP'); }
// W12: managing the membership in the app
{ const w = byOld('W12'); putAfter(w, 'ws/mem-employer', ['mobile:membership-manage', 'priya', 'APP', 'Manage the membership in the app', 'The app shows who pays, the status, validity and auto-renewal, and the actions: add a membership, join an initiative, switch between memberships.', 'Self-service from the phone.']); addApp(w, 'APP'); addPersona(w, 'priya'); }
// W14: Stores cart in the app
{ const w = byOld('W14'); putAfter(w, 'ws/sto-order', ['mobile:store-cart', 'priya', 'APP', 'Stores in the app', 'The same Stores cart in the app: delivery time, promo code and total, then checkout.', 'Shop from the phone at member prices.']); addApp(w, 'APP'); addPersona(w, 'priya'); }
// W16: used cars right after the catalogue; requests in the app
{ const w = byOld('W16'); const st = take(w, 'ws/cars-used'); putAfter(w, 'ws/cars-detail', st);
  putAfter(w, 'ws/cars-my-cars', ['mobile:cars-my-cars', 'priya', 'APP', 'My cars in the app', 'The member follows car requests and contracts in the app; a request that needs a document says which one.', 'No call to ask where a request stands.']); }
// W17: Media approves before publishing; events and tickets in the app before the gate
{ const w = byOld('W17'); const d = w.steps[idx(w, 'fu/d-event')]; d[4] = 'Management approves; the Media team then checks the event design and its preview and publishes it. Tabs for tickets, waiting list and complimentary tickets.'; d[5] = 'Free tickets are recorded; nothing is published before Media approves.';
  putAfter(w, 'ws/mem-event-detail', ['mobile:tickets', 'priya', 'APP', 'Events in the app', 'The same events in the app with filters by emirate and price; the member gets a ticket and shows it at the gate.', 'One ticket, on the website or the phone.']); addPersona(w, 'priya'); addPersona(w, 'reem');
  putAfter(w, 'mobile:tickets', ['mobile:ticket-qr', 'priya', 'APP', 'The ticket in the app', 'After paying, the ticket waits under My tickets with its own QR code, valid once at the gate.', 'No printed tickets.']); }
// W18: Ask Fazaa in the app
{ const w = byOld('W18'); putAfter(w, 'ws/ask-agent', ['mobile:ask-fazaa-chat', 'priya', 'APP', 'Ask Fazaa in the app', 'In the app, Ask Fazaa greets the member by name and answers with a link to the right screen; a person is one tap away.', 'Help on the phone without a call.']); addPersona(w, 'priya'); }
// W20: the approval flows step points to the foundation
{ const w = byOld('W20'); const s = w.steps[idx(w, 'new:fu-workflows')]; s[4] = 'Every approval route is a versioned flow (foundation F2). Workflow designers and the Super Admin open them in the flow designer to change steps.'; }
// W01: the final approval leads to the UAE PASS signatures
{ const w = byOld('W01'); const s = w.steps[idx(w, 'fu/r-final-decided')]; s[4] = 'Saeed sees only items that KAM, Finance and Legal all approved. After his approval the entity\'s signatory and then Fazaa Management sign with UAE PASS (foundation F3).'; s[5] = 'Signed by both sides, the agreement becomes active.';
  w.steps.splice(idx(w, 'fu/r-final-decided') + 1, 0, ['new:sg-fu-signed', 'saeed', 'FU', 'Signed by both with UAE PASS', 'The signing panel shows both signatures with name, time and masked Emirates ID, every signing request, and the signed PDF for download.', 'No paper and no scanned signatures.']); }
// W21: initiatives in the app
{ const w = byOld('W21'); putAfter(w, 'ws/pub-family', ['mobile:initiatives', 'priya', 'APP', 'Initiatives in the app', 'The app lists the open initiatives with who can apply, places left and closing date; Check eligibility starts the application.', 'Apply from the phone.']); addApp(w, 'APP'); addPersona(w, 'priya'); }
// W22: campaigns only; the catalogue moved to governance and deals to the merchant contract
{ const w = byOld('W22'); take(w, 'new:fu-memberships'); take(w, 'new:fu-membership-deals');
  w.name = 'Membership Campaigns'; w.concepts = ['campaign'];
  w.description = 'A campaign sells one membership from the catalogue, a base tier or a custom membership, for a limited time, at a set price, to the public or to selected entities. It has its own join link and QR code per channel; Management and the Media team approve it before it goes live, and joins are counted per campaign.';
  w.personas = ['noor', 'reem', 'sara']; w.input = 'A membership in the catalogue; the campaign\'s dates, price, target entities, channels and design files.'; }

// ============ new stories ============
PERSONAS.delicut = ['Delicut admin', 'Partner Admin, Delicut (merchant)', 'MPP'];
W.push({ id: 'W23', area: 'Fazaa Unified set-up', name: 'Custom Memberships & Membership Deals', tag: 'New memberships beyond the four tiers, used in agreements and valued by merchants', concepts: ['custom', 'deal', 'membership'],
  description: 'Fazaa creates new memberships, such as Veterans, beyond the four base tiers: from scratch or derived from an existing one, each on top of a base level with its own discount, descendants, prices, terms, card and designs. A membership is locked once anyone holds it. Entities add it to their agreements, the website shows it after the Media team approves, and merchants grant it extra values through a membership deal that is negotiated, approved and signed as an addendum.',
  func: 'Membership · Partnerships (KAM) · Finance · Legal · Management · Media',
  pains: ['PP2-04', 'PP-ENT-06', 'PP-ENT-04', 'PP-PRT-07', 'PP-PRT-08', 'PP-OFR-01', 'PP-RPT-04'],
  personas: ['mariam', 'khalid', 'delicut', 'saeed', 'sara'], apps: ['FU', 'MPP', 'BPP', 'PWS'],
  input: 'The membership\'s names, base level, default discount, descendants, prices, terms, card image and designs; a merchant and a proposed value for the deal.',
  output: 'An active custom membership in the catalogue, used in an entity agreement and shown on the website; a membership deal agreed, approved and signed, with its value applied at that merchant.',
  inputs: [],
  steps: [
    ['new:msh-list', 'mariam', 'FU', 'The membership catalogue', 'The four base tiers (Discount, Silver, Gold, Platinum) are locked and stay on every offer. Custom memberships such as Veterans, Usra and Frontline sit on top of a base level.', 'New memberships without development.'],
    ['new:msh-type', 'mariam', 'FU', 'A custom membership: Veterans', 'Default discount at every merchant, base level, descendants, prices, website flags, benefits and terms. Customers already hold it, so it is locked.', 'Terms that are in use never change under people\'s feet.'],
    ['new:msh-derive', 'mariam', 'FU', 'Derive a new membership', 'Derive copies Veterans into a new draft with its own code and names. Mariam changes the discount, base level, descendants or prices.', 'A new offer without touching the old one.'],
    ['new:msh-draft', 'mariam', 'FU', 'The derived draft', 'Veterans Plus is saved as a draft on top of Gold, marked derived from Veterans and not linked to it. Activate makes it selectable everywhere.', 'Changes are new versions, never edits of live terms.'],
    ['new:msh-media', 'mariam', 'FU', 'Card and media design', 'The card image for the member card, and the website and app designs with a live preview. Showing a membership on the website waits for the Media team.', 'Every membership looks designed on every channel.'],
    ['new:msh-usedby', 'mariam', 'FU', 'Where it is used', 'Used by lists the entity agreements, campaigns, initiatives and members that hold Veterans.', 'The impact of any change is visible.'],
    ['new:msh-agreement', 'khalid', 'FU', 'In an entity agreement', 'Under the four mandatory tier rows, the KAM adds Veterans with its own quantity and agreed price; the entity sees it in the portal and in its upload template.', 'Entities buy custom memberships like any tier.'],
    ['new:msh-deals', 'khalid', 'FU', 'Membership deals with merchants', 'A deal gives the holders of a custom membership extra value at one merchant. Every deal shows its round, value, turn and status.', 'Merchants add real value to a custom card.'],
    ['new:msh-deal-neg', 'khalid', 'FU', 'Negotiating a deal', 'Fazaa proposed 25% for Veterans at Delicut; Delicut answered 15%. Proposals, messages and files are in one thread; internal notes stay internal.', 'No email chains.'],
    ['new:msh-mpp-deal', 'delicut', 'MPP', 'The merchant answers in the portal', 'Delicut sees the membership\'s benefits, the proposal on the table and the thread, and can counter, accept or decline.', 'Both sides negotiate in one place.'],
    ['new:msh-deal-agreed', 'khalid', 'FU', 'Fazaa accepts', 'Khalid accepts the merchant\'s 15%. The deal is agreed and the addendum is ready to send for approval.', 'Agreement is recorded with its round.'],
    ['new:msh-deal-sent', 'khalid', 'FU', 'The addendum goes to approval', 'Send for approval starts the membership addendum flow (foundation F2): KAM, Finance, Legal, then Management, each in My tasks.', 'The same controlled route as a contract.'],
    ['new:msh-addendum-task', 'khalid', 'FU', 'The approval task', 'Each approver sees what changes (membership, value, period, signatures) and the addendum file, then approves or returns with a reason.', 'Every decision is recorded.'],
    ['new:msh-deal-active', 'khalid', 'FU', 'Signed and active', 'After the approvals, the merchant\'s signatory and Fazaa Management sign the addendum with UAE PASS (foundation F3). The Golden Dunes deal is active: 25% for Veterans at every outlet.', 'The signed value replaces the default discount at that merchant.'],
    ['new:msh-ws-plans', 'sara', 'PWS', 'On the website', 'With Show on website on and the Media team\'s approval, Veterans appears with the other plans; entity-only memberships stay hidden.', 'Published only when designed and approved.'],
  ] });
W.push({ id: 'W24', area: 'Members: services', name: 'Cart & Checkout: Vouchers, Tickets and Memberships', tag: 'One cart, one payment, codes and tickets at once, on the website and the app', concepts: ['voucher', 'event', 'promotion'],
  description: 'Members put vouchers, event tickets and memberships in one cart, apply a promotion code and pay once. Codes and tickets are issued as soon as the payment succeeds, with the saving and the points earned, and stay under My vouchers and tickets on the website and in the app. Fazaa sees every order.',
  func: 'Vouchers & Tickets · Membership sales · Finance · Member Experience',
  pains: ['PP-FIN-03', 'PP-VCH-04', 'PP-VCH-05', 'PP-VCH-08', 'PP-MEM-12', 'PP-MEM-20'],
  personas: ['ahmed', 'priya', 'layla'], apps: ['PWS', 'MWS', 'APP', 'FU'],
  input: 'A voucher, event tickets and a promotion code; a saved card or a new card.',
  output: 'A paid order with codes and tickets issued at once, the saving and the points recorded, visible to the member and to Fazaa.',
  inputs: [],
  steps: [
    ['new:ck-voucher', 'ahmed', 'PWS', 'Choose a voucher', 'The voucher page shows the design approved by Media, the value and the member price, limits and validity. Buy now puts it in the cart.', 'Vouchers bought online at member prices.'],
    ['new:ck-event', 'ahmed', 'PWS', 'Choose event tickets', 'Ticket types with a price per tier and stock left; the limit per member is shown. Get tickets adds them to the same cart.', 'Tickets and vouchers in one purchase.'],
    ['new:ck-event-added', 'ahmed', 'PWS', 'Added to the cart', 'The tickets wait in the cart; Go to cart opens it.', ''],
    ['new:ck-cart', 'ahmed', 'MWS', 'The cart and a promotion code', 'Every line with its quantity, the member savings, the promotion code (WELCOME10 here) and the points to earn.', 'One cart for vouchers, tickets and memberships.'],
    ['new:ck-checkout', 'ahmed', 'MWS', 'Checkout', 'Where the codes are sent, the payment method (saved card, Apple Pay or a new card) and the total. Items are held for 15 minutes.', 'Stock is reserved while the member pays.'],
    ['new:ck-result', 'ahmed', 'MWS', 'Paid: codes and tickets ready', 'The saving, the points earned and every code and ticket, sent by email too, with the receipt.', 'No paid order without codes.'],
    ['new:ck-my-vouchers', 'ahmed', 'MWS', 'My vouchers and tickets', 'Codes and tickets stay in the member area: view the code, gift it or report a problem.', 'Traceable to the member and the order.'],
    ['new:ck-orders', 'ahmed', 'MWS', 'My orders', 'Every order with its items, status and amount.', 'The member sees what they paid for.'],
    ['mobile:ck-app-voucher', 'priya', 'APP', 'In the app: a voucher', 'The same voucher in the app with its design, member price and Buy.', 'Same stock and prices on every channel.'],
    ['mobile:ck-app-cart', 'priya', 'APP', 'The app cart', 'The app has the same single cart with the promotion code and the total.', ''],
    ['mobile:ck-app-paid', 'priya', 'APP', 'Paid in the app', 'After payment the codes are ready in the app.', 'Pay on the phone, use it at once.'],
    ['mobile:ck-app-vouchers', 'priya', 'APP', 'My vouchers in the app', 'Bought codes and tickets are kept in the app, ready to show at the merchant or the gate.', ''],
    ['fu/x-orders', 'layla', 'FU', 'Fazaa sees every order', 'Orders paid today and this month, awaiting payment and refunds, for Support and Finance.', 'Sales and collection match.'],
  ] });

// fresh captures with the Media-approved designs replace the older website shots
{ const SWAP = { 'ws/pub-offers': 'new:ws-offers', 'ws/pub-offer-detail-visitor': 'new:ws-offer-detail', 'ws/pub-vouchers': 'new:ws-vouchers', 'ws/pub-events': 'new:ws-events' };
  for (const w of W) for (const st of w.steps) if (SWAP[st[0]]) st[0] = SWAP[st[0]];
  const o = byOld('W08'); const d = o.steps.find((st) => st[0] === 'new:ws-offer-detail'); if (d) d[4] = 'The offer page opens with the banner approved by the Media team, then the partner, the discount by membership, how to use it and sharing.'; }

// ============ the order of the stories: explain first, then use ============
// grouped by persona and application; each group has the Fazaa Unified part that serves it
const SECTIONS = [
  { key: 'setup', name: 'Fazaa Unified set-up', apps: ['FU', 'MPP'], why: 'Staff, roles, settings and the membership catalogue with its deals: the rules every later story uses.', stories: ['W20', 'W23'] },
  { key: 'ben', name: 'Beneficial partners', apps: ['BPP', 'FU'], why: 'Government and corporate entities: agreement, employees, joining, billing and self-service.', stories: ['W01', 'W02', 'W03', 'W04', 'W05'] },
  { key: 'mer', name: 'Merchant partners', apps: ['MPP', 'FU', 'API'], why: 'Merchants: joining, contract, offers, vouchers and use at the branch.', stories: ['W06', 'W07', 'W08', 'W09', 'W10'] },
  { key: 'mkt', name: 'Marketing and website', apps: ['CMS', 'FU', 'PWS'], why: 'Content and promotion codes, prepared before members buy.', stories: ['W19'] },
  { key: 'join', name: 'Members: joining and membership', apps: ['PWS', 'MWS', 'APP', 'FU'], why: 'How people become members (buy, campaign, initiative) and look after their membership on the website and the app.', stories: ['W11', 'W22', 'W21', 'W12', 'W13'] },
  { key: 'svc', name: 'Members: services', apps: ['PWS', 'MWS', 'APP', 'FU'], why: 'What members use every day: Stores, Amakin, Cars, Events, the cart for vouchers and tickets, and support.', stories: ['W14', 'W15', 'W16', 'W17', 'W24', 'W18'] },
];
const OLD2NEW = {};
{
  const out = []; let n = 0; const snap = Object.fromEntries(W.map((x) => [x.id, x]));
  for (const sec of SECTIONS) for (const old of sec.stories) { const w = snap[old]; n += 1; const id = 'W' + String(n).padStart(2, '0'); OLD2NEW[old] = id; w.old = old; w.id = id; w.area = sec.name; w.section = sec.key; out.push(w); }
  if (out.length !== W.length) throw new Error('every story must be placed');
  W.length = 0; W.push(...out);
  for (const sec of SECTIONS) sec.stories = sec.stories.map((o) => OLD2NEW[o]);
  for (const c of Object.values(CONCEPTS)) c.story = OLD2NEW[c.story] || c.story;
  CONCEPTS.custom.story = OLD2NEW.W23; CONCEPTS.deal.story = OLD2NEW.W23;
}

module.exports = { APPS, ROLES, PERSONAS, W, CONCEPTS, SECTIONS, OLD2NEW };
