/** The business's public contact details (shown in the contact block and the footer; Grow asks for them). */
export const BUSINESS = {
  phones: [
    { he: "אבישי", en: "Avishai", display: "058-539-8161", tel: "+972585398161" },
    { he: "דותן", en: "Dotan", display: "052-798-5702", tel: "+972527985702" },
  ],
  /** WhatsApp opens a chat with Avishai. */
  whatsapp: "972585398161",
  address: { he: "רחוב התאנה 72, מושב שובה", en: "72 HaTe'ena St., Moshav Shuva, Israel" },
} as const;

/** A contact email is shown only once a real one is set (the seed holds a placeholder). */
export const hasRealEmail = (email?: string | null) => !!email && !/example\.(com|org)$/i.test(email);
