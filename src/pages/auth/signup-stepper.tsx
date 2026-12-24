import {
  Step,
  StepIndicator,
  Stepper,
  StepSeparator,
  StepStatus,
  StepIcon,
  StepNumber,
  Text,
  Stack,
} from "@chakra-ui/react";

const steps = ["Admin Details", "Company Details", "Subscription", "Payment"];

export default function SignupStepper({
  currentStep,
  billingEnabled = true,
}: {
  currentStep: number;
  billingEnabled?: boolean;
}) {
  const visibleSteps = billingEnabled ? steps : steps.slice(0, 2);
  return (
    <Stack w="full" maxW="520px" mx="auto">
      <Stepper
        index={currentStep}
        colorScheme="purple"
        gap="0"
        style={{ alignItems: "flex-start" }}
      >
        {visibleSteps.map((step, index) => (
          <Step
            key={step}
            style={{
              flex: "1 1 0",
              minWidth: 0,
              flexDirection: "column",
              alignItems: "center",
              position: "relative",
              gap: 0,
            }}
          >
            <StepIndicator
              boxSize="28px"
              fontSize="14px"
              sx={{
                "[data-status=complete] &": {
                  background: "#5C00DD",
                  borderColor: "#B1BCD3",
                },
                "[data-status=active] &": {
                  background: "white",
                  borderColor: "#5C00DD",
                },
                "[data-status=incomplete] &": {
                  background: "white",
                  borderColor: "#B1BCD3",
                },
              }}
            >
              <StepStatus
                complete={<StepIcon />}
                active={<StepNumber />}
                incomplete={<StepNumber />}
              />
            </StepIndicator>
            <Text
              mt={2}
              fontSize={{ base: "12px", md: "14px" }}
              fontWeight="semiBold"
              textAlign="center"
              sx={{
                "[data-status=complete] &": { color: "brand.primary.600" },
                "[data-status=active] &": { color: "brand.primary.600" },
                "[data-status=incomplete] &": { color: "#B5BFC9" },
              }}
            >
              {step}
            </Text>

            {index < visibleSteps.length - 1 && (
              <StepSeparator
                style={{
                  position: "absolute",
                  top: "13px",
                  left: "calc(50% + 18px)",
                  width: "calc(100% - 36px)",
                  margin: 0,
                }}
              />
            )}
          </Step>
        ))}
      </Stepper>
    </Stack>
  );
}
