import React from "react";
import { render, screen } from "@testing-library/react";
import { UseFormRegister } from "react-hook-form";
import InputField from "@/components/UI/InputField.component";
import { createRegisterOptions } from "@/components/UI/utils/InputField.utils";

interface TestFormData {
  testField: string;
}

const mockRegister: UseFormRegister<TestFormData> = vi.fn((name) => ({
  onChange: vi.fn(),
  onBlur: vi.fn(),
  ref: vi.fn(),
  name,
}));

const TestComponent = ({
  type = "input",
  isRequired = false,
  inputPattern,
}: {
  type?: "input" | "textarea";
  isRequired?: boolean;
  inputPattern?: RegExp;
}) => {
  return (
    <InputField<TestFormData>
      name="testField"
      label="Test Field"
      htmlFor="testField"
      type={type}
      isRequired={isRequired}
      inputPattern={inputPattern}
      register={mockRegister}
    />
  );
};

describe("InputField", () => {
  describe("rendering", () => {
    it("renders input field with label", () => {
      // Arrange
      const expectedLabel = "Test Field";

      // Act
      render(<TestComponent />);
      const input = screen.getByLabelText(expectedLabel);

      // Assert
      expect(input).toBeInTheDocument();
    });

    it("renders textarea when specified", () => {
      // Arrange
      const expectedLabel = "Test Field";
      const expectedTag = "TEXTAREA";

      // Act
      render(<TestComponent type="textarea" />);
      const textarea = screen.getByLabelText(expectedLabel);

      // Assert
      expect(textarea).toBeInTheDocument();
      expect(textarea.tagName).toBe(expectedTag);
    });

    it("displays provided error message", () => {
      // Arrange
      const errorMessage = "This is an error message";
      const props = {
        name: "testField" as const,
        label: "Test Field",
        htmlFor: "testField",
        register: mockRegister,
        error: errorMessage,
      };

      // Act
      render(<InputField<TestFormData> {...props} />);

      // Assert
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  describe("accessibility", () => {
    (["input", "textarea", "tel"] as const).forEach((type) => {
      it(`links the error to the ${type} only while it is shown`, () => {
        // Arrange
        const props = {
          name: "testField" as const,
          label: "Test Field",
          htmlFor: "testField",
          register: mockRegister,
          isRequired: true,
          type,
        };
        const { rerender } = render(<InputField<TestFormData> {...props} />);
        const field = screen.getByLabelText("Test Field");

        // Assert - No error yet
        expect(field).toHaveAttribute("aria-required", "true");
        expect(field).toHaveAttribute("aria-invalid", "false");
        expect(field).not.toHaveAttribute("aria-describedby");

        // Act
        rerender(<InputField<TestFormData> {...props} error="Ugyldig verdi" />);

        // Assert
        expect(field).toHaveAttribute("aria-invalid", "true");
        expect(field).toHaveAttribute("aria-describedby", "testField-error");
        expect(screen.getByText("Ugyldig verdi")).toHaveAttribute(
          "id",
          "testField-error",
        );
      });
    });

    it("renders a telephone input when type is tel", () => {
      // Arrange
      const label = "Test Field";

      // Act
      render(
        <InputField<TestFormData>
          name="testField"
          label={label}
          htmlFor="testField"
          type="tel"
          register={mockRegister}
        />,
      );

      // Assert
      expect(screen.getByLabelText(label)).toHaveAttribute("type", "tel");
    });
  });

  describe("form registration", () => {
    it("creates required validation option when isRequired is true", () => {
      // Arrange
      const isRequired = true;
      const expectedMessage = "Dette feltet er påkrevd";

      // Act
      const options = createRegisterOptions(isRequired);

      // Assert
      expect(options.required).toBe(expectedMessage);
    });

    it("creates pattern validation option when pattern is provided", () => {
      // Arrange
      const pattern = /[A-Za-z]+/;
      const isRequired = false;

      // Act
      const options = createRegisterOptions(isRequired, pattern);

      // Assert
      expect(options.pattern).toBeDefined();
      expect((options.pattern as { value: RegExp }).value).toStrictEqual(
        pattern,
      );
    });
  });
});
