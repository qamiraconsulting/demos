// Prices, treatments, team, hours and answers live here. After a change, run: node source/build.mjs
var ORLA = {
  phone: "(03) 5550 0157", tel: "+61355500157", email: "hello@orlafinch.example", address: "18 Juniper Lane, Prahran VIC 3181",
  // 0 = Sunday. Opening and closing time in 24-hour numbers.
  hours: { 0: null, 1: null, 2: [9, 18], 3: [9, 18], 4: [9, 20], 5: [9, 20], 6: [9, 17] },
  closedDates: ["01-01", "01-26", "04-25", "12-25", "12-26"],
  firstVisitSaving: 25,
  team: [
    { id: "orla", name: "Orla Finch", role: "Founder, skin and brows", bio: "Orla opened the rooms in 2017 after ten years in busy city salons. She wanted one client in the room at a time, and no rushing.", fact: "Always has peppermint tea on the go." },
    { id: "juno", name: "Juno Park", role: "Lashes and brows", bio: "Juno maps every lash set to your eye shape and explains the look before starting. Many clients fall asleep, which Juno takes as a compliment.", fact: "Keeps a list of the best naps." },
    { id: "simone", name: "Simone Addo", role: "Nails", bio: "Simone is patient, precise and very good with short nails. Bring a photo or an idea, and you will work out the shade together.", fact: "Mixes a new polish shade every month." },
    { id: "carla", name: "Carla Reyes", role: "Makeup and waxing", bio: "Carla does soft everyday makeup, big event looks and calm wedding mornings. The waxing is quick, tidy and always with a chat.", fact: "Never travels without spare lashes." }
  ],
  cats: [
    { id: "face", name: "Face", img: "face", line: "Clean, rested skin, with a treatment chosen on the day.",
      guide: ["Tell us about allergies, medicines and any recent skin treatments when you book.", "Pause exfoliants and retinol for two days before.", "Come as you are. We take off your makeup here.", "Keep makeup off until the next morning and wear sunscreen."] },
    { id: "eyes", name: "Brows and lashes", img: "lashes", line: "Shaped to suit your face, not a trend.",
      guide: ["Have a quick, free patch test at least 48 hours before any tint, lift or lash set.", "Leave your brows alone so there is something to shape.", "Arrive without eye makeup or contact lenses.", "Keep lashes and brows dry for 24 hours, and skip steam and oil."] },
    { id: "nails", name: "Nails", img: "nails", line: "Neat shapes, strong colour and no chips by Friday.",
      guide: ["Tell us if you have gel on already, so we can allow time to remove it.", "Rub in some hand cream or cuticle oil the night before.", "Bring a photo, or save a shade from our colour try-on.", "Wear gloves for cleaning, and use cuticle oil every day."] },
    { id: "wax", name: "Waxing", img: "wax", line: "Quick, tidy and as gentle as waxing gets.",
      guide: ["Let hair grow to about half a centimetre.", "Exfoliate lightly the day before, then leave your skin alone.", "Wear something loose, and skip lotion on the area.", "Avoid hot showers, sun and the gym for 24 hours."] },
    { id: "makeup", name: "Makeup", img: "event", line: "You, on a very good day.",
      guide: ["For weddings, book your trial four to six weeks ahead.", "Keep your skincare simple and drink plenty of water.", "Arrive with clean, moisturised skin and a photo of your outfit.", "Take it off with a gentle cleanser before bed."] }
  ],
  // group: used by the time dial. who: the people who do this treatment.
  treatments: [
    { id: "signature", cat: "face", name: "Signature facial", price: 135, mins: 60, who: ["orla"], mood: ["glow"], what: "Double cleanse, gentle exfoliation, a mask chosen for your skin and a long face and shoulder massage." },
    { id: "express", cat: "face", name: "Express facial", price: 80, mins: 30, who: ["orla", "carla"], mood: ["glow"], what: "Cleanse, exfoliate and mask. Ideal for a lunch break or the day before an event." },
    { id: "calming", cat: "face", name: "Calming facial", price: 120, mins: 50, who: ["orla"], mood: ["glow"], what: "A fragrance-free facial with cool compresses for skin that is easily upset." },
    { id: "browtint", cat: "eyes", name: "Brow shape and tint", price: 48, mins: 30, who: ["orla", "juno"], mood: ["eyes"], what: "Mapping, wax or tweeze, then a tint matched to your hair." },
    { id: "lamination", cat: "eyes", name: "Brow lamination", price: 90, mins: 60, who: ["orla", "juno"], mood: ["eyes"], what: "Sets brow hairs in a fuller, brushed-up shape for up to six weeks. Includes a shape and tint." },
    { id: "lift", cat: "eyes", name: "Lash lift and tint", price: 95, mins: 60, who: ["juno"], mood: ["eyes"], what: "Curls and darkens your own lashes. It lasts about six to eight weeks." },
    { id: "lashset", cat: "eyes", name: "Classic lash extensions", price: 150, mins: 105, who: ["juno"], mood: ["eyes"], what: "One fine extension on each natural lash, mapped to your eye shape." },
    { id: "refill", cat: "eyes", name: "Lash refill", price: 95, mins: 60, who: ["juno"], mood: ["eyes"], what: "Fills the gaps in a classic set. Best at two to three weeks." },
    { id: "gel", cat: "nails", name: "Gel manicure", price: 70, mins: 50, who: ["simone"], mood: ["hands"], what: "Shape, cuticle care and two coats of gel colour. It lasts around two weeks." },
    { id: "french", cat: "nails", name: "French manicure", price: 78, mins: 60, who: ["simone"], mood: ["hands"], what: "A fine tip in white or any shade you like, finished in gel." },
    { id: "spapedi", cat: "nails", name: "Spa pedicure", price: 85, mins: 60, who: ["simone"], mood: ["hands"], what: "Warm soak, scrub, heel care, massage and polish." },
    { id: "underarm", cat: "wax", name: "Underarm wax", price: 25, mins: 15, who: ["carla"], mood: ["smooth"], what: "Low-heat wax with a cooling gel to finish." },
    { id: "halfleg", cat: "wax", name: "Half leg wax", price: 42, mins: 25, who: ["carla"], mood: ["smooth"], what: "Knee to ankle, front and back." },
    { id: "fullleg", cat: "wax", name: "Full leg wax", price: 65, mins: 40, who: ["carla"], mood: ["smooth"], what: "Thigh to ankle, front and back." },
    { id: "event", cat: "makeup", name: "Event makeup", price: 130, mins: 60, who: ["carla"], mood: ["out"], what: "Skin prep, full makeup and strip lashes if you want them." },
    { id: "trial", cat: "makeup", name: "Bridal trial", price: 150, mins: 75, who: ["carla"], mood: [], what: "Try your wedding look, take photos and change anything you like." },
    { id: "bridal", cat: "makeup", name: "Bridal makeup", price: 280, from: true, mins: 90, who: ["carla"], mood: [], what: "Your wedding makeup in the rooms or at your place, with a small touch-up kit to keep." }
  ],
  shades: [["Cherry", "#A8183A"], ["Fig", "#57213A"], ["Terracotta", "#B4573A"], ["Rosewood", "#A8606A"], ["Pistachio", "#B3C284"], ["Cocoa", "#472820"], ["Butter", "#F2DC9B"], ["Milk", "#FAF4EA"]],
  faqs: [
    ["Do I need a patch test?", "Yes, for tints, lifts and lash extensions. It is free, takes five minutes and needs to happen at least 48 hours before your visit.", "patch allergy tint reaction sensitive"],
    ["What if I need to cancel?", "Please tell us 24 hours before. Later changes are charged half the treatment price, because we hold the time only for you.", "cancel change reschedule move policy fee"],
    ["What happens if I run late?", "Up to ten minutes is fine. After that we may need to shorten your treatment so the next person starts on time.", "late delay running"],
    ["Can I bring a friend?", "Yes. We have three rooms, so two or three of you can be treated at the same time. Call us and we will line it up.", "friend group together party hen"],
    ["Is parking easy?", "There is two-hour parking on Juniper Lane, and the tram stop is a three-minute walk.", "park parking tram train car where find address location"],
    ["Is there step-free access?", "Yes. The front door and one treatment room are step-free, and the treatment bed lowers.", "wheelchair access disabled step ramp"],
    ["Which products do you use?", "Fragrance-light skincare that is not tested on animals. Tell us about allergies and we will check every label with you.", "product vegan cruelty brand ingredient"],
    ["Do you treat under-18s?", "Yes, for brows, nails and makeup, with a parent or guardian's consent.", "teen child age school formal young"]
  ]
};
if (typeof module !== "undefined") module.exports = ORLA;
