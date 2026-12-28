"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import PageHeader from "@/components/UI/PageHeader.component";
import Button from "@/components/UI/Button.component";
import InputField from "@/components/UI/InputField.component";
import { formSchema, FormData } from "./config/formConfig";

const SEND_ERROR_MESSAGE = "Feil under sending av skjema";

interface ContactFormProps {
  /** Resolves with the success message; rejects when sending fails */
  onSubmit?: (data: FormData) => Promise<string>;
  /** Success message to show instead of the form */
  initialResponse?: string;
  /** Error message to show below the form */
  initialError?: string;
}

/**
 * ContactForm component - A complete contact form with EmailJS integration
 * Handles both the form UI and submission logic in a single, clear component
 */
const ContactForm: React.FC<ContactFormProps> = ({
  onSubmit: onSubmitProp,
  initialResponse = "",
  initialError = "",
}) => {
  const [successMessage, setSuccessMessage] = useState(initialResponse);
  const [sendError, setSendError] = useState(initialError);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  /**
   * Default form submission handler using EmailJS.
   * Dynamically imports @emailjs/browser only when the user submits,
   * reducing the initial bundle size (Vercel React Best Practices Rule 2.2).
   */
  const defaultOnSubmit = async (data: FormData): Promise<string> => {
    const EMAIL_API_KEY = process.env.NEXT_PUBLIC_EMAIL_API_KEY ?? "changeme";
    const TEMPLATE_KEY =
      process.env.NEXT_PUBLIC_EMAIL_TEMPLATE_KEY ?? "changeme";
    const SERVICE_KEY = process.env.NEXT_PUBLIC_EMAIL_SERVICE_KEY ?? "changeme";

    const emailjs = (await import("@emailjs/browser")).default;
    emailjs.init(EMAIL_API_KEY);
    await emailjs.send(SERVICE_KEY, TEMPLATE_KEY, data);
    return "Takk for din beskjed";
  };

  const handleFormSubmit = async (data: FormData): Promise<void> => {
    const submitHandler = onSubmitProp ?? defaultOnSubmit;
    // Clear the old error first, so a repeated failure is announced again
    setSendError("");
    try {
      setSuccessMessage(await submitHandler(data));
    } catch {
      // Keep the form mounted so the user's input is not lost
      setSendError(SEND_ERROR_MESSAGE);
    }
  };

  return (
    <main data-testid="kontaktcontent" id="maincontent">
      <div className="mt-32 bg-graybg">
        <PageHeader>Kontakt</PageHeader>
        <div className="px-4 lg:px-0 xl:px-0 md:px-0">
          <div className="container mx-auto bg-slate-700 rounded-sm shadow-sm sm:mb-4">
            <div className="p-4 mx-auto md:h-full mt-4 flex flex-col justify-center items-center min-h-[470px]">
              <div className="p-2 md:p-6 pt-8">
                {!successMessage && (
                  <div className="bg-gray-800 p-4 md:p-6 rounded-lg pt-8">
                    <form
                      id="contact-form"
                      className="text-center"
                      onSubmit={handleSubmit(handleFormSubmit)}
                      aria-label="Contact Form"
                      data-tool-name="submit_contact_form"
                      data-tool-description="Submit a contact form to Dfweb with name, phone number, and message"
                      data-tool-schema='{"type":"object","properties":{"navn":{"type":"string","description":"Full name","minLength":2,"maxLength":100,"pattern":"^[a-zA-ZæøåÆØÅ ]+$"},"telefon":{"type":"string","description":"Norwegian phone number (8 digits)","pattern":"^\\d{8}$"},"tekst":{"type":"string","description":"Message text","minLength":10,"maxLength":1000}},"required":["navn","telefon","tekst"],"additionalProperties":false}'
                      data-tool-confirmation="required"
                    >
                      <fieldset>
                        <legend className="text-center mx-auto text-xl mt-4 sr-only">
                          Kontaktskjema
                        </legend>

                        <InputField<FormData>
                          name="navn"
                          label="Fullt navn"
                          htmlFor="navn"
                          register={register}
                          error={errors.navn?.message}
                          isRequired
                          title="Vennligst bruk norske bokstaver"
                          autoComplete="name"
                          spellCheck={false}
                        />
                        <br />

                        <InputField<FormData>
                          name="telefon"
                          label="Telefonnummer"
                          htmlFor="telefon"
                          register={register}
                          error={errors.telefon?.message}
                          isRequired
                          title="Vennligst oppgi et gyldig telefonnummer"
                          type="tel"
                          autoComplete="tel"
                          inputMode="tel"
                          spellCheck={false}
                        />
                        <br />

                        <InputField<FormData>
                          name="tekst"
                          label="Hva ønsker du å si?"
                          htmlFor="tekst"
                          register={register}
                          error={errors.tekst?.message}
                          isRequired
                          type="textarea"
                          spellCheck={true}
                        />
                        <br />
                      </fieldset>

                      <div className="-mt-4">
                        <Button
                          loading={isSubmitting}
                          data-testid="submit-button"
                        >
                          Send skjema
                        </Button>
                      </div>
                    </form>
                  </div>
                )}
                {/* Always mounted, so screen readers announce the result */}
                <output className="block">
                  {successMessage && (
                    <span className="block m-2 h-32 text-xl text-center text-gray-300">
                      {successMessage}
                    </span>
                  )}
                  {sendError && (
                    <span className="block m-4 text-center text-red-400">
                      {sendError}
                    </span>
                  )}
                </output>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ContactForm;
