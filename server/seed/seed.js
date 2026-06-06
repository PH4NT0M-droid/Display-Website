require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Slider = require('../models/Slider');
const Testimonial = require('../models/Testimonial');
const FAQ = require('../models/FAQ');
const Job = require('../models/Job');
const Company = require('../models/Company');
const Product = require('../models/Product');
const SiteContent = require('../models/SiteContent');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/restorax');
  console.log('MongoDB connected for seeding');
};

const seedData = async () => {
  await connectDB();

  // Clear existing data
  await Promise.all([
    User.deleteMany(),
    Slider.deleteMany(),
    Testimonial.deleteMany(),
    FAQ.deleteMany(),
    Job.deleteMany(),
    Company.deleteMany(),
    Product.deleteMany(),
    SiteContent.deleteMany(),
  ]);
  console.log('Cleared existing data');

  // Create admin user
  // NOTE: Change this password immediately after first login in production.
  // You can also set ADMIN_PASSWORD env var and use process.env.ADMIN_PASSWORD here.
  await User.create({
    username: 'Admin',
    password: process.env.ADMIN_PASSWORD || 'Admin123',
    role: 'superadmin',
  });
  console.log('Admin user created: username=Admin, password=' + (process.env.ADMIN_PASSWORD || 'Admin123'));

  // Sliders
  await Slider.insertMany([
    {
      title: 'Revolutionize Your Hotel Distribution',
      subtitle: 'All-in-One Channel Manager',
      description: 'Manage all your OTA channels from a single dashboard. Maximize occupancy and revenue with real-time sync.',
      imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200',
      buttonText: 'Get Started',
      buttonLink: '/contact',
      isActive: true,
      order: 1,
    },
    {
      title: 'Real-Time Inventory Sync',
      subtitle: 'Zero Double Bookings',
      description: 'Automatically update room availability across Booking.com, Expedia, Airbnb and 100+ OTAs instantly.',
      imageUrl: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200',
      buttonText: 'Learn More',
      buttonLink: '/products',
      isActive: true,
      order: 2,
    },
    {
      title: 'Smart Revenue Management',
      subtitle: 'Maximize Your RevPAR',
      description: 'AI-powered dynamic pricing and yield management to optimize your revenue round the clock.',
      imageUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200',
      buttonText: 'See Features',
      buttonLink: '/products',
      isActive: true,
      order: 3,
    },
  ]);
  console.log('Sliders seeded');

  // Testimonials
  await Testimonial.insertMany([
    {
      name: 'Rajesh Sharma',
      designation: 'General Manager',
      company: 'The Grand Palace Hotel',
      review: 'Restorax has transformed how we manage our online distribution. Our occupancy rate increased by 35% in just 3 months. The real-time sync is flawless!',
      rating: 5,
      imageUrl: '',
      isActive: true,
    },
    {
      name: 'Priya Nair',
      designation: 'Revenue Manager',
      company: 'Coastline Resorts',
      review: 'The dynamic pricing feature alone paid for the entire subscription within the first month. Absolutely love the analytics dashboard.',
      rating: 5,
      imageUrl: '',
      isActive: true,
    },
    {
      name: 'Amit Verma',
      designation: 'Owner',
      company: 'Verma Boutique Inn',
      review: 'As a small property owner managing everything myself, Restorax simplified my entire operation. Customer support is exceptional.',
      rating: 4,
      imageUrl: '',
      isActive: true,
    },
    {
      name: 'Sunita Patel',
      designation: 'Director of Operations',
      company: 'Heritage Hotels Group',
      review: 'We connected 8 properties to Restorax and the centralized dashboard is a game-changer. Highly recommend for hotel groups.',
      rating: 5,
      imageUrl: '',
      isActive: true,
    },
  ]);
  console.log('Testimonials seeded');

  // FAQs
  await FAQ.insertMany([
    {
      question: 'What is Restorax Channel Manager?',
      answer: 'Restorax is a cloud-based hotel channel management software that allows you to manage room inventory, rates, and availability across multiple Online Travel Agencies (OTAs) from a single dashboard.',
      category: 'General',
      order: 1,
      isActive: true,
    },
    {
      question: 'Which OTAs does Restorax connect with?',
      answer: 'Restorax integrates with 100+ OTAs including Booking.com, Expedia, Airbnb, MakeMyTrip, Goibibo, Agoda, Hotels.com, and many more. We continuously add new channel partners.',
      category: 'Integrations',
      order: 2,
      isActive: true,
    },
    {
      question: 'How does real-time synchronization work?',
      answer: 'When a booking is made on any connected OTA, Restorax instantly updates the availability across all other channels within seconds, eliminating the risk of double bookings.',
      category: 'Features',
      order: 3,
      isActive: true,
    },
    {
      question: 'Is there a free trial available?',
      answer: 'Yes! We offer a 14-day free trial with full access to all features. No credit card required to start your trial.',
      category: 'Pricing',
      order: 4,
      isActive: true,
    },
    {
      question: 'How long does the setup take?',
      answer: 'Most hotels are fully set up and live within 24-48 hours. Our onboarding team assists you at every step of the integration process.',
      category: 'General',
      order: 5,
      isActive: true,
    },
    {
      question: 'Do you offer customer support?',
      answer: 'We provide 24/7 customer support via chat, email, and phone. Dedicated account managers are available for premium plan subscribers.',
      category: 'Support',
      order: 6,
      isActive: true,
    },
  ]);
  console.log('FAQs seeded');

  // Jobs
  await Job.insertMany([
    {
      title: 'Senior Software Engineer - Backend',
      jobType: 'Full-Time',
      experience: '3-5 years',
      salaryRange: '₹12 LPA - ₹20 LPA',
      openings: 2,
      description: 'We are looking for an experienced backend engineer to build and scale our core channel management platform. You will work with Node.js, MongoDB, and microservices architecture.',
      requirements: [
        'Strong proficiency in Node.js and Express.js',
        'Experience with MongoDB and Redis',
        'Understanding of REST APIs and microservices',
        'Experience with AWS or similar cloud providers',
        'Strong problem-solving skills',
      ],
      isActive: true,
      postedDate: new Date(),
    },
    {
      title: 'Frontend Developer - React',
      jobType: 'Full-Time',
      experience: '2-4 years',
      salaryRange: '₹8 LPA - ₹15 LPA',
      openings: 1,
      description: 'Join our product team to build intuitive and responsive hotel management dashboards using React.js and modern frontend technologies.',
      requirements: [
        'Proficiency in React.js and TypeScript',
        'Experience with state management (Redux/Zustand)',
        'Strong CSS and UI/UX skills',
        'Familiarity with REST API integration',
        'Experience with Tailwind CSS is a plus',
      ],
      isActive: true,
      postedDate: new Date(),
    },
    {
      title: 'Sales Executive - SaaS',
      jobType: 'Full-Time',
      experience: '1-3 years',
      salaryRange: '₹5 LPA - ₹10 LPA + Incentives',
      openings: 3,
      description: 'Drive growth by acquiring new hotel clients across India. Develop relationships with hotel owners, GMs, and revenue managers to demonstrate the value of Restorax.',
      requirements: [
        'Experience in B2B SaaS or hospitality sales',
        'Excellent communication and presentation skills',
        'Strong negotiation and closing skills',
        'Willingness to travel',
        'Knowledge of hotel/hospitality industry preferred',
      ],
      isActive: true,
      postedDate: new Date(),
    },
    {
      title: 'Customer Success Intern',
      jobType: 'Internship',
      experience: '0-1 year',
      salaryRange: '₹15,000 - ₹20,000/month',
      openings: 2,
      description: 'Support our growing customer base of hotels. Help with onboarding, training, and resolving customer queries. Great opportunity to learn SaaS operations in the hospitality tech space.',
      requirements: [
        'Pursuing or recently completed graduation',
        'Good communication skills in English and Hindi',
        'Tech-savvy with ability to learn new software quickly',
        'Customer-oriented mindset',
      ],
      isActive: true,
      postedDate: new Date(),
    },
  ]);
  console.log('Jobs seeded');

  // Company content
  await Company.insertMany([
    {
      section: 'about',
      title: 'About Restorax',
      content: 'Restorax is a leading hospitality technology company dedicated to empowering hotels and accommodation providers with cutting-edge channel management solutions. Founded in 2020, we have helped over 5,000 properties across India and Southeast Asia streamline their online distribution and maximize revenue. Our platform connects hotels to the world\'s leading OTAs, enabling seamless inventory management, dynamic pricing, and real-time synchronization — all from one intuitive dashboard.',
      imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
      isActive: true,
    },
    {
      section: 'vision',
      title: 'Our Vision',
      content: 'To be the most trusted hospitality technology partner for every hotel property in Asia, democratizing access to world-class distribution technology regardless of property size. We envision a future where every hotelier, from boutique inns to large hotel chains, can compete effectively in the global marketplace through intelligent, automated, and data-driven tools.',
      imageUrl: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800',
      isActive: true,
    },
    {
      section: 'mission',
      title: 'Our Mission',
      content: 'Our mission is to simplify hotel distribution management by providing an all-in-one platform that saves time, reduces errors, and increases revenue. We are committed to continuous innovation, exceptional customer support, and building long-term partnerships with our hotel clients. Every feature we build is driven by real hotelier needs and market demands.',
      imageUrl: 'https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?w=800',
      isActive: true,
    },
    {
      section: 'founder',
      title: 'Message from the Founder',
      content: 'Having spent over a decade in the hospitality industry, I witnessed firsthand the challenges hotels face managing multiple booking channels. The constant risk of double bookings, manual rate updates, and missed revenue opportunities inspired me to build Restorax. Our goal is simple: give every hotelier the tools that were previously available only to large chains. Today, I am proud that Restorax is helping thousands of hoteliers grow their business smarter.',
      imageUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=800',
      isActive: true,
    },
  ]);
  console.log('Company content seeded');

  // Products
  await Product.insertMany([
    {
      section: 'channel-manager',
      title: 'Channel Manager',
      content: 'Connect to 100+ OTAs simultaneously and manage all your bookings, rates, and inventory from a single dashboard. Our two-way XML connectivity ensures real-time updates with zero lag.',
      imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800',
      features: [
        'Real-time inventory sync across all channels',
        'Two-way XML connectivity',
        'Bulk rate update tool',
        'Overbooking protection',
        'Channel performance analytics',
      ],
      order: 1,
      isActive: true,
    },
    {
      section: 'booking-engine',
      title: 'Direct Booking Engine',
      content: 'Convert your website visitors into direct bookings with our commission-free booking engine. Fully customizable to match your brand and optimized for mobile users.',
      imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800',
      features: [
        'Commission-free direct bookings',
        'Mobile-responsive design',
        'Multiple payment gateway integrations',
        'Promotional codes and offers',
        'Upselling and add-on management',
      ],
      order: 2,
      isActive: true,
    },
    {
      section: 'revenue-manager',
      title: 'Revenue Management System',
      content: 'AI-powered yield management and dynamic pricing to maximize your RevPAR. Automatically adjust rates based on demand, occupancy, competitor pricing, and market trends.',
      imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800',
      features: [
        'AI-powered dynamic pricing',
        'Competitor rate shopping',
        'Demand forecasting',
        'RevPAR optimization',
        'Customizable pricing rules',
      ],
      order: 3,
      isActive: true,
    },
    {
      section: 'property-management',
      title: 'Property Management System',
      content: 'A comprehensive PMS integrated with your channel manager for end-to-end property operations management including front desk, housekeeping, billing, and reporting.',
      imageUrl: 'https://images.unsplash.com/photo-1565329921943-7e537b7a2ea9?w=800',
      features: [
        'Front desk management',
        'Housekeeping management',
        'Integrated billing and invoicing',
        'Guest profile management',
        'Comprehensive reporting suite',
      ],
      order: 4,
      isActive: true,
    },
  ]);
  console.log('Products seeded');

  // Site content (CMS keys)
  await SiteContent.insertMany([
    { key: 'header.logoText', value: 'Restorax', type: 'text' },
    {
      key: 'header.navLinks',
      value: [
        { to: '/', label: 'Home' },
        { to: '/products', label: 'Products' },
        { to: '/company', label: 'Company' },
        { to: '/careers', label: 'Work With Us' },
        { to: '/contact', label: 'Contact' },
      ],
      type: 'json',
    },
    { key: 'header.ctaText', value: 'Get Started', type: 'text' },
    { key: 'footer.brandText', value: 'Restorax', type: 'text' },
    {
      key: 'footer.description',
      value: 'India\'s upcoming largest Channel Manager integrated with PMS. Streamline your hotel operations and maximize revenue with our powerful platform.',
      type: 'text',
    },
    { key: 'footer.quickLinksTitle', value: 'Quick Links', type: 'text' },
    { key: 'footer.contactTitle', value: 'Contact Us', type: 'text' },
    {
      key: 'footer.contactItems',
      value: [
        { icon: 'MapPin', label: 'Address', value: '123 Tech Park, Bangalore, Karnataka 560001, India' },
        { icon: 'Mail', label: 'Email', value: 'info@restorax.com' },
        { icon: 'Globe', label: 'Website', value: 'restorax.com' },
        { icon: 'Phone', label: 'Phone', value: '+91 98765 43210' },
      ],
      type: 'json',
    },
    { key: 'footer.privacyText', value: 'Privacy Policy', type: 'text' },
    { key: 'footer.termsText', value: 'Terms of Service', type: 'text' },
    { key: 'home.heroBadge', value: 'Channel Manager + PMS', type: 'text' },
    { key: 'home.heroPrimaryCta', value: 'Get Started Free', type: 'text' },
    { key: 'home.heroSecondaryCta', value: 'Book a Demo', type: 'text' },
    { key: 'home.whyTitle', value: 'Why Choose Restorax?', type: 'text' },
    { key: 'home.whySubtitle', value: 'Everything you need to run a successful hotel operation — all in one powerful platform.', type: 'text' },
    {
      key: 'home.whyItems',
      value: [
        { icon: 'Headphones', title: '24/7 Support', description: 'Round-the-clock dedicated support team ready to assist you anytime, anywhere. Never face a challenge alone.' },
        { icon: 'Zap', title: 'Real-time Sync', description: 'Instant synchronization across all connected channels. Zero lag, zero overbooking, maximum efficiency.' },
        { icon: 'Plug', title: 'Easy Integration', description: 'Connect with your existing PMS, payment gateways, and 100+ OTAs in minutes, not days.' },
        { icon: 'Calendar', title: 'Booking Management', description: 'Centralized dashboard to manage all reservations, modifications, and cancellations seamlessly.' },
        { icon: 'TrendingUp', title: 'Revenue Optimization', description: 'Dynamic pricing engine that automatically adjusts rates based on demand, competition, and seasonality.' },
        { icon: 'BarChart2', title: 'Smart Analytics', description: 'Data-driven insights and reports to help you understand performance and make better decisions.' },
      ],
      type: 'json',
    },
    { key: 'home.roleTitle', value: 'The Role of a Channel Manager', type: 'text' },
    { key: 'home.roleSubtitle', value: 'Discover how Restorax simplifies hotel operations and drives revenue growth across all channels.', type: 'text' },
    {
      key: 'home.roleFeatures',
      value: [
        { icon: 'Globe', title: 'Multi-Channel Distribution', description: 'Distribute your inventory across Booking.com, Expedia, Airbnb, MakeMyTrip and 100+ OTAs simultaneously.' },
        { icon: 'RefreshCw', title: 'Automatic Rate Updates', description: 'Update rates across all channels in real-time. Set rules once and let the system handle the rest.' },
        { icon: 'Shield', title: 'Overbooking Protection', description: 'Advanced inventory management prevents double-bookings and protects your hotel reputation.' },
        { icon: 'DollarSign', title: 'Revenue Management', description: 'Yield management tools help you price right at the right time to maximize occupancy and revenue.' },
        { icon: 'Users', title: 'Guest Communication', description: 'Automated pre-arrival, in-stay, and post-stay communication to enhance the guest experience.' },
        { icon: 'Award', title: 'Reporting & Analytics', description: 'Comprehensive reports on bookings, revenue, channel performance, and more in one place.' },
      ],
      type: 'json',
    },
    { key: 'home.testimonialTitle', value: 'What Our Customers Say', type: 'text' },
    { key: 'home.testimonialSubtitle', value: 'Trusted by hoteliers across India to manage their revenue and operations.', type: 'text' },
    { key: 'home.faqTitle', value: 'Frequently Asked Questions', type: 'text' },
    { key: 'home.faqSubtitle', value: 'Got questions? We\'ve got answers. If you don\'t find what you\'re looking for, reach out to us.', type: 'text' },
    {
      key: 'home.statsItems',
      value: [
        { label: 'Hotels Onboarded', value: '500+' },
        { label: 'OTA Integrations', value: '100+' },
        { label: 'Revenue Managed', value: '₹50Cr+' },
        { label: 'Uptime SLA', value: '99.9%' },
      ],
      type: 'json',
    },
    { key: 'home.ctaTitle', value: 'Ready to Transform Your Hotel Business?', type: 'text' },
    { key: 'home.ctaSubtitle', value: 'Join 500+ hoteliers who are already using Restorax to maximize revenue and streamline operations.', type: 'text' },
    { key: 'home.ctaPrimaryText', value: 'Start Free Trial', type: 'text' },
    { key: 'home.ctaSecondaryText', value: 'Learn More', type: 'text' },
    { key: 'products.heroBadge', value: 'Restorax Platform', type: 'text' },
    { key: 'products.heroTitle', value: 'Restorax Channel Manager', type: 'text' },
    { key: 'products.heroSubtitle', value: 'The all-in-one platform to distribute, manage, and optimize your hotel inventory across every online channel.', type: 'text' },
    { key: 'products.featuresTitle', value: 'Powerful Features', type: 'text' },
    { key: 'products.featuresSubtitle', value: 'Everything below is managed from the Admin Panel and loaded from database.', type: 'text' },
    { key: 'products.whyTitle', value: 'Why Choose Restorax?', type: 'text' },
    { key: 'products.whySubtitle', value: 'Product highlights configured via admin panel.', type: 'text' },
    { key: 'products.sectionsTitle', value: 'Product Sections', type: 'text' },
    { key: 'products.sectionsSubtitle', value: 'Live section data from API.', type: 'text' },
    { key: 'company.heroTitle', value: 'About Restorax', type: 'text' },
    { key: 'company.heroSubtitle', value: 'Building the future of hotel technology in India', type: 'text' },
    { key: 'company.emptyStateText', value: 'Company content is not available yet. Please add sections from Admin Panel.', type: 'text' },
    { key: 'careers.heroTitle', value: 'Work With Us', type: 'text' },
    { key: 'careers.heroSubtitle', value: 'Join our growing team and help shape the future of hotel technology in India.', type: 'text' },
    { key: 'careers.openTitle', value: 'Open Positions', type: 'text' },
    { key: 'careers.openSubtitle', value: 'Find your perfect role and grow with us.', type: 'text' },
    { key: 'careers.emptyTitle', value: 'No open positions currently', type: 'text' },
    { key: 'careers.emptySubtitle', value: 'Check back soon or send us your resume at careers@restorax.com', type: 'text' },
    { key: 'contact.heroTitle', value: 'Contact Us', type: 'text' },
    { key: 'contact.heroSubtitle', value: 'Get in touch with our team. We\'d love to hear from you.', type: 'text' },
    { key: 'contact.formTitle', value: 'Send us a Message', type: 'text' },
    { key: 'contact.infoTitle', value: 'Get in Touch', type: 'text' },
    { key: 'contact.departments', value: ['Sales', 'Support', 'Technical', 'General'], type: 'json' },
    {
      key: 'contact.infoItems',
      value: [
        { icon: 'MapPin', label: 'Address', value: '123 Tech Park, Bangalore, Karnataka 560001, India' },
        { icon: 'Mail', label: 'Email', value: 'info@restorax.com' },
        { icon: 'Globe', label: 'Website', value: 'restorax.com' },
        { icon: 'Phone', label: 'Phone', value: '+91 98765 43210' },
      ],
      type: 'json',
    },
    { key: 'quickEnquiry.buttonText', value: 'Quick Enquiry', type: 'text' },
    { key: 'quickEnquiry.title', value: 'Quick Enquiry', type: 'text' },
    { key: 'quickEnquiry.subtitle', value: 'We\'ll get back to you shortly!', type: 'text' },
    { key: 'quickEnquiry.nameLabel', value: 'Name *', type: 'text' },
    { key: 'quickEnquiry.mobileLabel', value: 'Mobile *', type: 'text' },
    { key: 'quickEnquiry.emailLabel', value: 'Email', type: 'text' },
    { key: 'quickEnquiry.remarksLabel', value: 'Remarks', type: 'text' },
    { key: 'quickEnquiry.submitText', value: 'Submit Enquiry', type: 'text' },
    { key: 'quickEnquiry.submittingText', value: 'Submitting...', type: 'text' },
  ]);
  console.log('Site content seeded');

  console.log('\n✅ Database seeded successfully!');
  console.log('Admin credentials: username=Admin, password=Admin123');
  process.exit(0);
};

seedData().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
