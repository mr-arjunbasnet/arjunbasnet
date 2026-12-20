import type { Service } from "../types.ts";
import { SERVICE_PRICES, priceLabel } from "../site.ts";

/*
 * Provider facts were read at source on 2026-12-20: docs.khalti.com (web
 * checkout, test environment, refunds), Khalti's merchant terms and gateway
 * FAQ, developer.esewa.com.np (Epay, Test credentials), eSewa's merchant
 * documents post, and Nepal Rastra Bank's PSO/PSP list of 2082/06/28.
 * No provider publishes its commission, so none is stated here.
 */
const ROUTE = "/services/payment-gateway-integration";

export const paymentGatewayIntegration: Service = {
  slug: "payment-gateway-integration",
  name: "Payment Gateway Integration",
  navLabel: "Payment Gateways",
  group: "build",
  order: 10,
  featured: false,
  startingPrice: SERVICE_PRICES.paymentIntegration,
  icon: "Wallet",
  serviceType: "Payment Gateway Integration",
  tagline: "Take eSewa, Khalti or Fonepay payments on your website or app.",
  heading: "Payment Gateway Integration in Nepal",
  metaDescription:
    "Payment gateway integration in Nepal for websites and apps: eSewa, Khalti and Fonepay, the documents you need, what it costs, and how each payment is verified.",
  keywords: [
    "payment gateway integration Nepal",
    "eSewa payment gateway integration",
    "Khalti payment gateway integration",
    "Fonepay integration cost",
    "eSewa integration website",
    "online payment for website Nepal",
  ],

  primaryAnswer: {
    id: "what-payment-gateway-integration-involves",
    question: "What does payment gateway integration involve?",
    answer:
      "Payment gateway integration connects your website or app to a licensed payment company, so an order is marked as paid only when the money has arrived. The customer chooses eSewa, Khalti or a bank option, pays on that company's own page or app, and is sent back to you. The step that gets missed comes next. A customer landing on your success page is not proof of payment, because that page can be reached without paying. eSewa and Khalti both tell merchants to confirm the final status with their servers, and eSewa offers a status check for cases where no reply arrives within 5 minutes. I build that check in, and decide with you what the site does when a payment fails, is cancelled or stays pending. The merchant account is in your business's name, and the money goes to you and never through me.",
    primaryRoute: ROUTE,
    supporting: [
      "Good reasons to add one: staff match payment screenshots to orders by hand, or customers ask for a way to pay online.",
      "Reasons to wait: the business is not registered yet, or a QR code at the counter already covers how people pay you.",
    ],
  },

  answers: [
    {
      id: "payment-gateway-integration-cost-nepal",
      question: "How much does payment gateway integration cost in Nepal?",
      answer: `Adding a payment gateway starts from ${priceLabel(SERVICE_PRICES.paymentIntegration)} with me, for one provider on a website or app I can get into and change. Each further gateway is priced the same way, because every provider has its own keys, statuses and refund rules. An old or undocumented system raises the price, and so do recurring payments and refunds handled inside your own admin. The provider's charges are separate and go to the provider. Khalti, for example, says it takes a one-time API charge and a service fee on each transaction. I found no published commission rate I could quote here, so ask for yours in writing before you sign, including any annual fee. One case where you may not need me: eSewa and Khalti both have free WooCommerce plugins. If your store runs on WooCommerce and someone on your team is comfortable with its settings, try the plugin first.`,
      primaryRoute: ROUTE,
    },
    {
      id: "which-payment-gateway-nepal",
      question: "Which payment gateway should a website in Nepal use?",
      answer:
        "The best first gateway is usually the one your customers already pay you with, and your last 50 payments will show which that is. eSewa is the obvious choice if most of them arrive from eSewa wallets. Khalti says its gateway also takes internet banking, mobile banking and SCT cards from people without a Khalti account, which helps when customers are spread across many banks. Fonepay reaches people through their bank's own app. Its newer online product, Checkout by Fonepay, launched in July 2026 with 11 banks and finance companies, so ask Fonepay or your bank which product your business can get. Whichever you choose must be licensed, because the e-commerce Directive allows only gateways approved by Nepal Rastra Bank. The central bank's list of October 2025 includes all three. Start with one, watch how many people abandon the payment, and add a second when customers ask for it.",
      primaryRoute: ROUTE,
    },
    {
      id: "documents-esewa-khalti-merchant",
      question: "What documents do you need for an eSewa or Khalti merchant account?",
      answer:
        "For a private limited company, eSewa asks for the certificate of incorporation, PAN or VAT certificate, latest tax clearance, a board minute authorising the account, citizenship copies of the signatories or directors, and a completed KYM form. A sole proprietor with NPR 1 lakh or more in yearly transactions needs the firm's registration, PAN or VAT certificate, tax clearance and citizenship copy. Below that amount the list is lighter: eSewa accepts a ward office letter confirming the business, with the owner's citizenship and personal PAN. Khalti lists company registration, PAN or VAT certificate, latest tax clearance and a logo. It lets you integrate and test without them, but you cannot withdraw the money to a bank until they are in place. Both can ask for more depending on the type of business. Apply first, because approval is the part nobody on the development side can speed up.",
      primaryRoute: ROUTE,
    },
    {
      id: "payment-failed-refund-website-nepal",
      question: "What should happen when an online payment fails or needs a refund?",
      answer:
        "A failed or unfinished payment should leave the order unpaid, tell the customer plainly, and let them try again without creating a second order. A pending payment needs its own state: the site waits, asks the provider for the final status, and only then releases the goods. Khalti's payment links expire after 60 minutes by default, so an abandoned checkout can be closed safely after that. Refunds need a written routine. The e-commerce Directive gives a seller 7 days to pay a refund that is due, and Khalti's terms say the money must return to the same wallet, never as cash. Most small shops can issue refunds from the provider's dashboard and record them on the order. I test these cases before launch, some with small real payments, because Khalti's test system does not support bank or card payments. A successful test payment alone proves very little.",
      primaryRoute: ROUTE,
    },
  ],

  faqs: [
    {
      id: "faq-payment-timeline",
      question: "How long does it take to add eSewa or Khalti to a website?",
      answer:
        "Plan for 1 to 2 weeks of work for one gateway on a site in good order. The merchant approval runs alongside and is the provider's decision, so I cannot promise a date for it. Building against the test system can start before your live account is approved.",
    },
    {
      id: "faq-payment-existing-site",
      question: "Can you add payments to a website someone else built?",
      answer:
        "Usually, if you can give me access to the site and its hosting. I check the code first and tell you what I find before you commit. If the site is out of date or cannot be changed safely, I will say so, because taking payments on it would be the wrong next step.",
    },
    {
      id: "faq-payment-foreign-cards",
      question: "Can customers outside Nepal pay by card?",
      answer:
        "That normally needs an online card gateway from a bank in Nepal, which is separate from a wallet. The bank decides who is approved, the fee and how you are paid. Stripe did not list Nepal among its supported countries when I checked in December 2026. Ask your bank first, and I can connect the gateway once it gives you access.",
    },
    {
      id: "faq-payment-mobile-app",
      question: "Can you add these gateways to a mobile app?",
      answer:
        "Yes. Khalti provides kits for Android, iOS and Flutter, and eSewa can open its own app for the customer to approve the payment. Physical goods and services can be paid for this way. Digital content sold inside the app is different, because Apple and Google generally require their own payment systems for it.",
    },
    {
      id: "faq-payment-details-safe",
      question: "Will my website store customers' payment details?",
      answer:
        "No. Customers enter their PIN or bank login with the payment company, not on your website. Your site keeps the order number, amount, status and the provider's transaction number, which is enough to trace a payment or refund it. The secret keys stay on your server, never in the page or inside the app.",
    },
  ],

  deliverables: [
    "One payment gateway connected to your website or app",
    "A server check that confirms the status and amount before an order is marked paid",
    "Clear messages and a retry for failed, cancelled and pending payments",
    "The provider's transaction number saved on every order",
    "Test payments, then small real ones, including a failure and a refund",
    "A one-page guide for staff on checking a payment and giving a refund",
  ],

  process: [
    {
      step: 1,
      title: "Choose and apply",
      description:
        "Look at how customers pay you today, pick the gateway, and send the merchant application with the right documents. You apply, and I supply the technical details.",
      duration: "2–3 days, plus the provider's approval",
    },
    {
      step: 2,
      title: "Connect the test system",
      description:
        "Build the payment step against the provider's test environment, with the server check in place from the start.",
      duration: "3–5 days",
    },
    {
      step: 3,
      title: "Try to break it",
      description:
        "Cancel halfway, let a payment expire, press pay twice, and open the success page without paying. The order has to be right each time.",
      duration: "1–2 days",
    },
    {
      step: 4,
      title: "Go live with small payments",
      description:
        "Switch to your live keys, make small real payments and a refund, check that the money shows in your merchant account, and show staff how to read it.",
      duration: "1–2 days",
    },
  ],

  outcomes: [
    "Orders are marked paid by the provider's record, not by a customer's screenshot",
    "Staff stop matching wallet notifications to orders by hand",
    "Failed and pending payments have a clear answer for the customer",
    "The merchant account, keys and money stay with your business",
  ],

  tools: ["eSewa ePay", "Khalti", "Fonepay", "WooCommerce", "Next.js", "Flutter"],

  // No payment project is written up on /work, so nothing is claimed here.
  proof: [],
  relatedServices: ["ecommerce-development", "web-development", "mobile-app-development"],
  publishedAt: "2026-12-20",
  updatedAt: "2026-12-20",
};
