export const doctor = {
  name: "Dr. Anoop Singh Khod",
}

export const hospital = {
  name: "Ravindra Hospital",
  address: "Jindal Road, New Model Town, Hisar, Haryana 125005",
  city: "Hisar, Haryana 125005",
  email: "info@ravindrahospital.org",
  phones: [
    { display: "+91 9996023463", href: "tel:+919996023463" },
    { display: "+91 7206323463", href: "tel:+917206323463" },
    { display: "+91 9896445140", href: "tel:+919896445140" },
  ],
  // Name query resolves to the doctor's Google Business listing, so the map shows the place pin.
  mapEmbedUrl:
    "https://www.google.com/maps?q=Dr.+Anoop+Singh+Khod+-+Best+gastrosurgeon+in+Hisar,+Best+GI+oncosurgeon+in+Hisar&z=17&hl=en&output=embed",
  directionsUrl: "https://maps.app.goo.gl/xj1e18jCeKDHSRWX9",
}

export const education = [
  {
    degree: "MBBS",
    institution: "Government Medical College (GMC), Kota",
    period: "2010 – 2016",
  },
  {
    degree: "MS (General Surgery)",
    institution: "SPMC, Bikaner",
    period: "2016 – 2019",
  },
  {
    degree: "DrNB (Surgical Gastroenterology)",
    institution: "BLK-MAX Super Speciality Hospital, New Delhi",
    period: "2022 – 2025",
  },
  {
    degree: "NOTSS Introductory Workshop",
    institution: "AIG Hospital, Hyderabad",
    period: "November 2023",
  },
]

export type Publication = {
  title: string
  journal: string
  year: string
  href: string
}

export const publications: Publication[] = [
  {
    title:
      "Post-bariatric surgery nutritional supplementation: An evaluation of compliance and nutrient adequacy in the Indian patients",
    journal: "Journal of Minimal Access Surgery",
    year: "2025",
    href: "https://journals.lww.com/jmas/fulltext/9900/post_bariatric_surgery_nutritional.214.aspx",
  },
  {
    title:
      "Application of Fixed Landmark Based Step-up Approach to Attain Critical View of Safety in Laparoscopic Cholecystectomy",
    journal: "HPB",
    year: "2024",
    href: "https://www.hpbonline.org/article/S1365-182X(24)01798-2/fulltext",
  },
  {
    title:
      "Decoding the Conundrum: Navigating Intra-operatively Encountered Suspicious Gallbladder Wall Thickening with Laparoscopic Transhepatic Needle Decompression and Beyond Cystic Plate Cholecystectomy",
    journal: "Annals of Surgical Oncology",
    year: "2024",
    href: "https://pubmed.ncbi.nlm.nih.gov/37962742/",
  },
  {
    title:
      "Pancreatic cystic neoplasms: a comprehensive approach to diagnosis and management",
    journal: "Oncology and Translational Medicine",
    year: "2023",
    href: "https://journals.lww.com/otm/fulltext/2023/12000/pancreatic_cystic_neoplasms__a_comprehensive.6.aspx",
  },
  {
    title:
      "Traumatic rupture of jejunal Burkitt’s lymphoma with intestinal transection",
    journal: "Journal of Indian Association of Pediatric Surgeons",
    year: "2019",
    href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6322174/",
  },
  {
    title:
      "Comparative study of preoperative intra-incisional infiltration of ceftriaxone vs intravenous ceftriaxone",
    journal: "International Surgery Journal",
    year: "2019",
    href: "https://www.ijsurgery.com/index.php/isj/article/view/4147",
  },
].sort((a, b) => Number(b.year) - Number(a.year))

export type GalleryPhoto = {
  /** Matches a caption key under gallery.captions in lib/translations.ts */
  key:
    | "conferenceBuchler"
    | "conferenceNimura"
    | "conferenceMunikrishnan"
    | "blkTeam"
    | "iasgCourse"
    | "iasgCertificate"
  src: string
}

export const galleryPhotos: GalleryPhoto[] = [
  { key: "conferenceBuchler", src: "/gallery/conference-buchler.jpg" },
  { key: "iasgCourse", src: "/gallery/iasg-aig-course.jpg" },
  { key: "conferenceNimura", src: "/gallery/conference-nimura.jpg" },
  { key: "blkTeam", src: "/gallery/blk-team.jpg" },
  { key: "iasgCertificate", src: "/gallery/iasg-aig-certificate.jpg" },
  { key: "conferenceMunikrishnan", src: "/gallery/conference-munikrishnan.jpg" },
]

export const profilePhoto = {
  src: "/ask-profile.png",
  width: 700,
  height: 704,
}
