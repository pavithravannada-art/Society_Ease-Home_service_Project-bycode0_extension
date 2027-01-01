import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import Notice from '../models/Notice.js';
import ServiceRequest from '../models/ServiceRequest.js';
import SlotBooking from '../models/SlotBooking.js';
import SlotCapacity from '../models/SlotCapacity.js';
import User from '../models/User.js';

const demoUsers = [
  {
    name: 'Society Admin',
    email: 'admin@societyease.local',
    phone: '5550101000',
    role: 'admin',
    passwordEnv: 'SEED_ADMIN_PASSWORD',
  },
  {
    name: 'Maintenance Staff',
    email: 'staff@societyease.local',
    phone: '5550101001',
    role: 'staff',
    specialization: 'Electrical',
    passwordEnv: 'SEED_STAFF_PASSWORD',
  },
  {
    name: 'Sample Resident',
    email: 'resident@societyease.local',
    phone: '5550101002',
    role: 'resident',
    block: 'A',
    flatNumber: '402',
    passwordEnv: 'SEED_RESIDENT_PASSWORD',
  },
  {
    name: 'Second Sample Resident',
    email: 'resident2@societyease.local',
    phone: '5550101003',
    role: 'resident',
    block: 'B',
    flatNumber: '205',
    passwordEnv: 'SEED_RESIDENT_PASSWORD',
  },
];

async function seed() {
  for (const demoUser of demoUsers) {
    const password = process.env[demoUser.passwordEnv];
    if (!password || password.length < 12) {
      throw new Error(`${demoUser.passwordEnv} must be set to a password with at least 12 characters`);
    }

    const { passwordEnv, ...profile } = demoUser;
    await User.updateOne(
      { email: profile.email },
      {
        $setOnInsert: {
          ...profile,
          passwordHash: await bcrypt.hash(password, 12),
        },
      },
      { upsert: true }
    );
  }

  const [admin, staff, residentA, residentB] = await Promise.all([
    User.findOne({ email: 'admin@societyease.local' }),
    User.findOne({ email: 'staff@societyease.local' }),
    User.findOne({ email: 'resident@societyease.local' }),
    User.findOne({ email: 'resident2@societyease.local' }),
  ]);
  if (!admin || !staff || !residentA || !residentB) {
    throw new Error('Could not load all demo accounts after seeding');
  }

  const serviceRequests = [
    {
      requestCode: 'SRV-DEMO-1001',
      resident: residentA._id,
      block: residentA.block,
      flatNumber: residentA.flatNumber,
      category: 'Electrical',
      title: 'Kitchen light needs repair',
      description: 'The ceiling light flickers and needs a technician to inspect it.',
      priority: 'High',
      status: 'Assigned',
      assignedTo: staff._id,
      dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
    {
      requestCode: 'SRV-DEMO-1002',
      resident: residentB._id,
      block: residentB.block,
      flatNumber: residentB.flatNumber,
      category: 'Plumbing',
      title: 'Bathroom tap is leaking',
      description: 'There is a slow leak under the bathroom sink.',
      priority: 'Medium',
      status: 'Open',
      dueAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
    },
  ];
  for (const record of serviceRequests) {
    await ServiceRequest.updateOne(
      { requestCode: record.requestCode },
      { $setOnInsert: record },
      { upsert: true }
    );
  }

  const bookingDate = new Date();
  bookingDate.setUTCDate(bookingDate.getUTCDate() + 14);
  const demoBookingDate = bookingDate.toISOString().slice(0, 10);
  const bookingSeeds = [
    {
      bookingCode: 'ELC-DEMO-2001',
      bookingType: 'ELECTRONICS',
      resident: residentA._id,
      block: residentA.block,
      flatNumber: residentA.flatNumber,
      bookingDate: demoBookingDate,
      timeSlot: '12:00-15:00',
      needsServiceLift: true,
      vendorOrMoverName: 'City Home Appliances',
      contactPhone: residentA.phone,
      status: 'Approved',
      gatePassCode: '700501',
      adminRemarks: 'Approved for delivery and installation.',
      electronicsDetails: {
        itemType: 'AC',
        brandModel: 'CoolBreeze 1.5T Inverter',
        requiresInstallation: true,
        quantity: 1,
      },
    },
    {
      bookingCode: 'SHF-DEMO-3001',
      bookingType: 'SHIFTING',
      resident: residentB._id,
      block: residentB.block,
      flatNumber: residentB.flatNumber,
      bookingDate: demoBookingDate,
      timeSlot: '09:00-12:00',
      needsServiceLift: true,
      vendorOrMoverName: 'Reliable Movers',
      contactPhone: residentB.phone,
      vehicleNumber: 'KA-01-AB-2345',
      status: 'Pending',
      shiftingDetails: {
        moveType: 'Move-Out',
        otherAddress: 'New address to be confirmed',
        estimatedBoxes: 24,
        heavyItems: ['Sofa', 'Refrigerator'],
        clearance: {
          duesCleared: true,
          noPendingComplaints: false,
          liftSlotConfirmed: true,
        },
      },
    },
  ];

  const demoBookings = [];
  for (const record of bookingSeeds) {
    await SlotBooking.updateOne(
      { bookingCode: record.bookingCode },
      { $setOnInsert: record },
      { upsert: true }
    );
    const booking = await SlotBooking.findOne({ bookingCode: record.bookingCode });
    if (!booking) throw new Error(`Could not load demo booking ${record.bookingCode}`);
    demoBookings.push(booking);
  }

  for (const booking of demoBookings) {
    const key = {
      bookingType: booking.bookingType,
      block: booking.block,
      bookingDate: booking.bookingDate,
      timeSlot: booking.timeSlot,
    };
    const activeCount = await SlotBooking.countDocuments({
      ...key,
      status: { $in: ['Pending', 'Approved', 'In Progress'] },
    });
    await SlotCapacity.updateOne(
      key,
      { $set: { activeCount }, $setOnInsert: key },
      { upsert: true }
    );
  }

  const notices = [
    {
      title: 'Welcome to SocietyEase',
      body: 'Use this portal to coordinate home services, bookings, and community updates.',
      category: 'General',
      targetBlock: 'ALL',
      pinned: true,
      createdBy: admin._id,
    },
    {
      title: 'Water tank maintenance',
      body: 'Block B water supply may be interrupted from 10 AM to noon on the scheduled maintenance day.',
      category: 'Maintenance',
      targetBlock: 'B',
      pinned: false,
      createdBy: admin._id,
    },
  ];
  for (const notice of notices) {
    await Notice.updateOne(
      { title: notice.title },
      { $setOnInsert: notice },
      { upsert: true }
    );
  }

  console.log('Demo accounts, service requests, bookings, slot availability, and notices are ready.');
}

try {
  await connectDatabase();
  await seed();
} finally {
  await mongoose.disconnect();
}
