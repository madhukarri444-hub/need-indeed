export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Telangana",
  "Tamil Nadu",
  "Karnataka",
  "Maharashtra",
  "Delhi",
  "Kerala",
  "West Bengal",
  "Gujarat",
  "Uttar Pradesh",
  "Other",
];

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

export const CATEGORIES = ["Blood", "Platelets", "Medicines", "Oxygen", "Financial", "Other"];

export const INFLUENCER_DIRECTORY = {
  "Andhra Pradesh": [
    { name: "AP Blood Donors Community", email: "ap-donors@example.org", focus: "Visakhapatnam / Coastal AP" },
    { name: "Youth Red Cross Volunteer Desk", email: "yrc-ap@example.org", focus: "Statewide Emergency" },
  ],
  "Telangana": [
    { name: "Hyderabad Blood Connect", email: "hyd-blood@example.org", focus: "Hyderabad / Secunderabad" },
  ],
  "Tamil Nadu": [
    { name: "TN Emergency Relief Network", email: "tn-relief@example.org", focus: "Chennai / Statewide" },
  ],
  "Karnataka": [
    { name: "Bengaluru Blood Help", email: "blr-help@example.org", focus: "Bengaluru" },
  ],
  "Default": [
    { name: "All-India Need Indeed Volunteers", email: "volunteers@example.org", focus: "Pan-India Amplification" },
  ],
};

export function getInfluencersForState(state) {
  return INFLUENCER_DIRECTORY[state] || INFLUENCER_DIRECTORY.Default;
}