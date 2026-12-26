// Everything the hotel is likely to change lives here.
window.COPPER_LEAF = {
  // "enquiry": buttons open the enquiry form, which writes a WhatsApp message or an email.
  // "link":    buttons go straight to bookingUrl (an online booking engine, Booking.com, and so on).
  bookingMode: "enquiry",
  bookingUrl: "",

  // "full":   animations run for everyone, and a button in the footer turns them off.
  // "system": visitors who switched off animations on their device get the calm version.
  motion: "full",

  whatsapp: "946645179190", // digits only, with the country code
  email: "info@copperleaf.lk",

  // photo is a general picture of the rooms, not of that exact room type
  rooms: [
    { name: "Family suite", text: "The largest suite, for big families or a group of friends.", size: "75–80 m²", sleeps: "6 guests + 2 infants", beds: "3 double beds", photo: "assets/room-suite.webp" },
    { name: "Family room", text: "Two double beds and a sofa bed, so everyone stays together.", size: "50–55 m²", sleeps: "5 guests + 2 infants", beds: "2 double beds, 1 sofa bed", photo: "assets/room-cane-desk.webp" },
    { name: "Double room deluxe", text: "Extra space, an open bathroom, a walk-in closet and a couch that turns into a bed.", size: "38 m²", sleeps: "3 guests + 1 infant", beds: "1 double bed, 1 sofa bed", photo: "assets/room-wardrobe.webp" },
    { name: "Double room superior", text: "A bright room with a garden view, a separate toilet and a balcony.", size: "28 m²", sleeps: "2 guests + 1 infant", beds: "1 double bed", photo: "assets/room-double.webp" },
    { name: "Double room comfort", text: "Natural wood furniture, an open bathroom and a balcony overlooking the mountains.", size: "28–30 m²", sleeps: "2 guests + 1 infant", beds: "1 double bed", photo: "assets/room-balcony.webp" },
    { name: "Single room comfort", text: "A comfortable room for one, suited to solo and business travellers.", size: "18–20 m²", sleeps: "1 guest", beds: "1 single bed", photo: "assets/room-desk.webp" }
  ]
};
