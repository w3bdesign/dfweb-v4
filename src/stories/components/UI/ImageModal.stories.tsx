// CSF Factories stories use preview.meta() instead of a default export
/* eslint-disable storybook/default-exports */
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";

import preview from "../../../../.storybook/preview";
import ImageModal from "@/components/UI/ImageModal.component";
import type { ImageModalProps } from "@/components/UI/ImageModal.component";

const ModalWithTrigger = ({
  isOpen: initiallyOpen,
  onClose,
  ...props
}: ImageModalProps) => {
  const [isOpen, setIsOpen] = useState(initiallyOpen);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="rounded-sm bg-matrix-dark p-3 text-white"
      >
        Vis større bilde
      </button>
      <ImageModal
        {...props}
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          onClose();
        }}
      />
    </>
  );
};

const meta = preview.meta({
  component: ImageModal,
  args: {
    isOpen: false,
    onClose: () => {},
    src: "/images/storybook/project-2560x1440.png",
    alt: "Skjermbilde av et eksempelprosjekt",
    title: "Eksempelprosjekt",
    naturalWidth: 2560,
    naturalHeight: 1440,
  },
  parameters: {
    // Modals cover the page, so give each Docs example its own iframe
    docs: { story: { inline: false, height: "500px" } },
  },
  render: (args) => <ModalWithTrigger {...args} />,
});

// Modal open on load
export const Open = meta.story({ args: { isOpen: true } });

// Long titles are cut off, and small images are not enlarged
export const SmallImageWithLongTitle = meta.story({
  args: {
    isOpen: true,
    title:
      "Et prosjekt med et veldig langt navn som ikke får plass på én linje",
    naturalWidth: 480,
    naturalHeight: 270,
  },
});

// Opens from a button, closes with the close button and returns focus
export const OpenAndClose = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Vis større bilde" });

    await userEvent.click(trigger);
    const dialog = canvas.getByRole("dialog", { name: "Eksempelprosjekt" });
    await expect(dialog.matches(":modal")).toBe(true);
    const closeButton = canvas.getByRole("button", {
      name: "Lukk bildevisning",
    });
    await expect(closeButton).toHaveFocus();

    await userEvent.click(closeButton);
    await waitFor(() => expect(dialog).not.toBeVisible());
    await expect(trigger).toHaveFocus();
  },
});
