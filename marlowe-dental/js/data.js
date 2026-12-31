// All treatments, prices, people, hours and FAQs live here. After a change, run: node source/build.mjs
var MARLOWE = {
  phone: "(03) 5550 0142", tel: "+61355500142", email: "hello@marlowedental.example",
  address: "42 Linden Row, Fitzroy VIC 3065",
  // 0 = Sunday. Opening and closing time in 24-hour numbers.
  hours: { 0: null, 1: [8, 18], 2: [8, 18], 3: [8, 18], 4: [8, 20], 5: [8, 18], 6: [9, 14] },
  closedDates: ["01-01", "01-26", "04-25", "12-25", "12-26"],
  newPatientPrice: 179,
  team: [
    { id: "helena", name: "Dr Helena Marsh", role: "Principal dentist", bio: "Helena opened Marlowe to run the kind of practice she wanted as a patient. She looks after implants, crowns and complex care.", away: "Rows on the Yarra before most of us are awake." },
    { id: "adrian", name: "Dr Adrian Lim", role: "Dentist", bio: "Adrian sees many of our nervous patients and plans clear aligner treatment. He explains each step before he starts it.", away: "Bakes sourdough and brings in the good loaves." },
    { id: "grace", name: "Dr Grace Bennett", role: "Dentist", bio: "Grace enjoys family dentistry, from first check-ups to root canal treatment. Children tend to leave with a new favourite joke.", away: "Sings alto in a community choir." },
    { id: "isla", name: "Isla Novak", role: "Dental hygienist", bio: "Isla takes care of cleans, gum health and whitening. She gives practical advice that fits the time you have.", away: "Is slowly restoring a 1970s caravan." },
    { id: "mateo", name: "Mateo Silva", role: "Oral health therapist", bio: "Mateo treats children and teenagers, and helps families build brushing habits that last past the first week.", away: "Coaches under-tens football on Saturdays." },
    { id: "tessa", name: "Tessa Cole", role: "Practice manager", bio: "Tessa runs the front desk, sorts out health fund claims and finds a time when it seems there isn't one.", away: "Knows every good coffee within two blocks." }
  ],
  treatments: [
    { id: "checkup", name: "Check-up, clean and X-rays", short: "A full look at your teeth and gums, a professional clean and small X-rays.", price: 220, from: false, mins: 60, visits: "1 visit, 60 minutes", cat: "general", who: ["helena", "adrian", "grace"], img: "welcome", happens: "We talk through your history, check your teeth, gums and jaw, take X-rays if you need them, then clean and polish.", after: "You can eat and drink straight away. We suggest a check-up every six months, or as your dentist advises." },
    { id: "kids", name: "Children's check-up", short: "A relaxed visit for ages 2 to 17, with time to explore the chair first.", price: 140, from: false, mins: 40, visits: "1 visit, 40 minutes", cat: "general", who: ["mateo", "grace"], img: "kids", happens: "Your child can sit with you or in the big chair. We count and check their teeth, clean them gently and show them how to brush.", after: "No special care needed. If we apply fluoride, wait 30 minutes before eating or drinking." },
    { id: "filling", name: "White filling", short: "A tooth-coloured repair for a small hole, chip or worn edge.", price: 190, from: true, mins: 45, visits: "1 visit, 45 minutes", cat: "general", who: ["adrian", "grace", "helena"], img: "brushes", happens: "We numb the area, remove the decay, then build the tooth back up in layers and match the colour.", after: "Wait until the numbness wears off before eating. Mild sensitivity for a few days is common." },
    { id: "emergency", name: "Emergency visit", short: "Same-day help for toothache, a broken tooth or a lost filling.", price: 120, from: true, mins: 30, visits: "1 visit, 30 minutes", cat: "general", who: ["helena", "adrian", "grace"], img: "chairside", happens: "We find the cause, help you get comfortable and explain your options and costs before any further treatment.", after: "You leave with written advice and, if needed, a follow-up time." },
    { id: "whitening", name: "Teeth whitening", short: "Professional whitening in the chair, with trays to top up at home.", price: 590, from: false, mins: 75, visits: "1 visit, 75 minutes", cat: "cosmetic", who: ["isla", "helena"], img: "smile", happens: "We check that whitening suits you, protect your gums, then apply the gel in short rounds.", after: "Avoid coffee, red wine and strongly coloured food for 48 hours. Some sensitivity can occur. Results vary." },
    { id: "veneer", name: "Porcelain veneer", short: "A thin porcelain cover for the front of a chipped, worn or stained tooth.", price: 1450, from: true, unit: "per tooth", mins: 60, visits: "2 to 3 visits", cat: "cosmetic", who: ["helena", "adrian"], img: "consult", happens: "We plan the shape with you, prepare the tooth, fit a temporary cover, then bond the finished veneer.", after: "Brush and floss as normal. Avoid biting pens or ice." },
    { id: "aligners", name: "Clear aligners", short: "Removable, nearly invisible trays that move teeth step by step.", price: 4900, from: true, mins: 45, visits: "6 to 18 months", cat: "cosmetic", who: ["adrian"], img: "consult", happens: "We scan your teeth, show you the planned movement on screen and fit your first set. Progress checks are every 6 to 8 weeks.", after: "Wear the aligners 20 to 22 hours a day, then a retainer at night once you finish." },
    { id: "crown", name: "Crown", short: "A full cover that protects a cracked or heavily filled tooth.", price: 1650, from: true, mins: 75, visits: "2 visits", cat: "restorative", who: ["helena", "adrian"], img: "chairside", happens: "We shape the tooth, scan it and place a temporary crown. At the second visit we fit the final one and check your bite.", after: "Avoid sticky food while the temporary crown is on. After that, care for it like your other teeth." },
    { id: "rootcanal", name: "Root canal", short: "Treatment that removes infection from inside a tooth so you can keep it.", price: 1100, from: true, mins: 90, visits: "2 to 3 visits", cat: "restorative", who: ["grace", "helena"], img: "chairside", happens: "We numb the tooth, clean the inside, then seal it. Many teeth also need a crown afterwards, which we price separately.", after: "The tooth may feel tender for a few days. Call us if pain or swelling gets worse." },
    { id: "implant", name: "Dental implant", short: "A titanium root and crown that replaces a single missing tooth.", price: 5200, from: true, mins: 60, visits: "3 to 5 visits over several months", cat: "restorative", who: ["helena"], img: "consult", happens: "After a scan and planning visit, we place the implant, let the bone heal around it, then attach the crown.", after: "Eat soft food for the first days and follow the cleaning steps we give you. All surgery carries risks, which we go through with you first." }
  ],
  faqs: [
    ["Do I need a referral?", "No. You can book directly with any of our team, online or by phone."],
    ["How often should I have a check-up?", "Every six months suits most people. Your dentist may suggest a different interval based on your teeth and gums."],
    ["Which health funds do you accept?", "We can process claims on the spot for most Australian health funds with extras cover. Bring your card and you pay only the gap."],
    ["Can I pay in instalments?", "Yes. For treatment over $500 we offer weekly payments over 12, 26 or 52 weeks with no interest. Approval is needed before treatment starts."],
    ["Do you see children?", "Yes, from age two. Eligible children can also use the Child Dental Benefits Schedule. Ask us to check before the visit."],
    ["What if I feel very nervous?", "Tell us when you book. We will plan a longer visit, agree on a stop signal and start with a conversation rather than treatment."],
    ["Will I know the cost before treatment?", "Yes. You receive a written quote with item numbers before we begin, and we check with you if anything changes."],
    ["What is your cancellation policy?", "Please give us 24 hours' notice so we can offer the time to someone else. Late changes may have a $50 fee."],
    ["How early should I arrive?", "Ten minutes early for a first visit, so there is time for your medical form. Five minutes is plenty after that."],
    ["Is there parking?", "There is free two-hour street parking on Linden Row and an accessible space beside our entrance."],
    ["Is the clinic wheelchair accessible?", "Yes. We have step-free entry, a wide treatment room on the ground floor and an accessible bathroom."],
    ["Are dental X-rays safe?", "Our digital X-rays use a very low dose. We take them only when they help us, and please tell us if you are or may be pregnant."]
  ]
};
if (typeof module !== "undefined") module.exports = MARLOWE;
