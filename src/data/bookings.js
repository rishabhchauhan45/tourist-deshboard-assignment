const CUSTOMER_NAMES = [
  'Aarav Sharma',
  'Priya Verma',
  'Rahul Rawat',
  'Ananya Singh',
  'Arjun Negi',
  'Neha Joshi',
  'Vikram Thakur',
  'Meera Chauhan',
  'Rohit Bisht',
  'Kavita Rana',
  'Aman Bhatt',
  'Sneha Kapoor',
  'Aditya Mehta',
  'Pooja Rathore',
  'Karan Malhotra',
  'Riya Sharma',
  'Rohan Verma',
  'Aditi Rawat',
  'Saurabh Joshi',
  'Nisha Thakur',
  'Abhishek Rana',
  'Simran Kaur',
  'Manish Chauhan',
  'Shreya Mehta',
];

const REAL_INDIAN_TREKS = [
  'Kedarkantha Winter Trek',
  'Brahmatal Trek',
  'Hampta Pass Trek',
  'Valley of Flowers Trek',
  'Kuari Pass Trek',
  'Dayara Bugyal Trek',
  'Bhrigu Lake Trek',
  'Markha Valley Trek',
  'Goechala Trek',
  'Tarsar Marsar Trek',
  'Har Ki Dun Trek',
  'Nag Tibba Trek',
];

export function generateBookingsForVendor(vendor) {
  if (!vendor || vendor.bookingsCount === 0) return [];

  const trekNames =
    vendor.id === '101'
      ? ['Hampta Pass Trek', 'Bhrigu Lake Trek', 'Beas Kund Summit Camp', 'Kedarkantha Winter Trek']
      : vendor.id === '902'
      ? [
          'Harishchandragad Konkankada Night Trek',
          'Kalsubai Sunrise Summit',
          'Sandan Valley Rappelling Batch',
          'Rajmachi Monsoon Trail',
        ]
      : [
          REAL_INDIAN_TREKS[Number(vendor.id) % REAL_INDIAN_TREKS.length],
          REAL_INDIAN_TREKS[(Number(vendor.id) + 3) % REAL_INDIAN_TREKS.length],
          REAL_INDIAN_TREKS[(Number(vendor.id) + 6) % REAL_INDIAN_TREKS.length],
          REAL_INDIAN_TREKS[(Number(vendor.id) + 9) % REAL_INDIAN_TREKS.length],
        ];

  const bookings = [];

  for (let i = 1; i <= 14; i += 1) {
    const day = String(15 + (i % 14)).padStart(2, '0');
    bookings.push({
      id: `AT-${vendor.id}-U${String(i).padStart(3, '0')}`,
      customerName: CUSTOMER_NAMES[(i + Number(vendor.id)) % CUSTOMER_NAMES.length],
      customerPhone: `+91 98*** **${String(10 + i).padStart(2, '0')}`,
      trekName: trekNames[i % trekNames.length],
      seats: (i % 3) + 1,
      amountPaisa: ((i % 4) + 2) * 425000,
      bookingDate: `2026-12-${day}T09:00:00Z`,
      departureDate: `2026-12-${String(18 + (i % 12)).padStart(2, '0')}T02:00:00Z`,
      category: 'upcoming',
      status: i % 5 === 0 ? 'PENDING_BALANCE' : 'CONFIRMED',
    });
  }

  for (let i = 1; i <= 13; i += 1) {
    const day = String(1 + (i % 25)).padStart(2, '0');
    bookings.push({
      id: `AT-${vendor.id}-P${String(i).padStart(3, '0')}`,
      customerName: CUSTOMER_NAMES[(i + 5 + Number(vendor.id)) % CUSTOMER_NAMES.length],
      customerPhone: `+91 97*** **${String(20 + i).padStart(2, '0')}`,
      trekName: trekNames[(i + 1) % trekNames.length],
      seats: (i % 2) + 1,
      amountPaisa: ((i % 3) + 2) * 380000,
      bookingDate: `2026-10-${day}T11:30:00Z`,
      departureDate: `2026-11-${day}T01:30:00Z`,
      category: 'past',
      status: 'COMPLETED',
    });
  }

  for (let i = 1; i <= 5; i += 1) {
    const day = String(10 + i * 2).padStart(2, '0');
    bookings.push({
      id: `AT-${vendor.id}-C${String(i).padStart(3, '0')}`,
      customerName: CUSTOMER_NAMES[(i + 9) % CUSTOMER_NAMES.length],
      customerPhone: `+91 96*** **${String(40 + i).padStart(2, '0')}`,
      trekName: trekNames[(i + 2) % trekNames.length],
      seats: 2,
      amountPaisa: 760000,
      bookingDate: `2026-11-${day}T14:15:00Z`,
      departureDate: `2026-11-${String(15 + i * 2).padStart(2, '0')}T02:00:00Z`,
      category: 'cancelled',
      status: 'CANCELLED_REFUNDED',
    });
  }

  return bookings;
}
