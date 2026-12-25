import type { Metadata } from "next";
export const metadata: Metadata = { title: "Terms and Conditions", alternates: { canonical: "/terms" } };
export default function Terms() {
  return (
    <article className="wrap prose-legal max-w-3xl! pb-24 pt-36 md:pt-48">
      <h1 className="text-[clamp(1.66rem,4.08vw,3.06rem)]">Terms and Conditions</h1>
      <p className="mt-6">Last updated 24 December 2026. These terms cover your use of this website. Project work is covered by a separate written agreement.</p>
      <h2>Using this website</h2>
      <p>You may browse this website and contact us about our services. Please do not misuse it, for example by attempting to disrupt it, gain unauthorised access or send unlawful content.</p>
      <h2>Information on this website</h2>
      <p>We describe our services as accurately as we can, but the content is general information and not an offer or professional advice. Projects labelled as demonstrations are concepts, not client work.</p>
      <h2>Enquiries and quotes</h2>
      <p>Sending an enquiry does not create a contract. Work begins only once both parties have accepted a written quote or agreement that sets out scope, fees and timelines.</p>
      <h2>Intellectual property</h2>
      <p>The Nilazo name, logo, design and content on this website belong to Nilazo or its licensors. Technology names and logos belong to their respective owners and do not imply endorsement.</p>
      <h2>Links</h2>
      <p>Links to other websites are provided for convenience. We are not responsible for their content.</p>
      <h2>Liability</h2>
      <p>To the extent the law allows, we are not liable for loss arising from the use of this website or from its being unavailable. Nothing here limits rights that cannot be limited by law.</p>
      <h2>Contact</h2>
      <p>Questions about these terms can be sent through the <a href="/#contact">enquiry form</a>.</p>
    </article>
  );
}
