import React from "react";
import ContactForm from "@/components/Kontakt/ContactForm.component";
import { FormData } from "@/components/Kontakt/config/formConfig";

/**
 * Props for the ContactFormWithMocks story.
 */
type StoryProps = {
  simulateError?: boolean;
  initialResponse?: string;
  initialError?: string;
};

/**
 * A special version of ContactForm for stories.
 * This renders the actual ContactForm component but provides a mock
 * onSubmit handler to prevent real email submissions and simulate responses.
 */
const ContactFormWithMocks: React.FC<StoryProps> = ({
  simulateError = false,
  initialResponse = "",
  initialError = "",
}) => {
  /**
   * Simulated form submission that doesn't make any actual API calls.
   * It resolves with the success message, or rejects to simulate a failed send.
   */
  const mockOnSubmit = async (data: FormData): Promise<string> => {
    console.warn("Story mock: Form submitted with data:", data);

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    if (simulateError) {
      throw new Error("Story mock: simulated send failure");
    }
    return "Takk for din beskjed";
  };

  return (
    <ContactForm
      onSubmit={mockOnSubmit}
      initialResponse={initialResponse}
      initialError={initialError}
    />
  );
};

export default ContactFormWithMocks;
