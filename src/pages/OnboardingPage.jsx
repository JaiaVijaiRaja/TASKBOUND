import { useState } from 'react'
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PrimaryButton, SecondaryButton } from '../components/ui/index.js'
import { ROUTES } from '../constants/app.js'
import { OnboardingLayout } from '../features/onboarding/OnboardingLayout.jsx'
import { StepHowItWorks } from '../features/onboarding/StepHowItWorks.jsx'
import { StepProfile } from '../features/onboarding/StepProfile.jsx'
import { StepReady } from '../features/onboarding/StepReady.jsx'
import { StepWelcome } from '../features/onboarding/StepWelcome.jsx'
import { ONBOARDING_STEPS } from '../features/onboarding/onboardingConstants.js'
import { validateDisplayName } from '../features/onboarding/onboardingValidation.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useApp } from '../hooks/useApp.js'

/**
 * Multi-step onboarding flow introducing TASKBOUND and preparing user profile state.
 */
export function OnboardingPage() {
  useDocumentTitle('Onboarding')
  const navigate = useNavigate()
  const { displayName: savedDisplayName, setDisplayName } = useApp()

  const [stepIndex, setStepIndex] = useState(0)
  const [onboardingData, setOnboardingData] = useState({
    displayName: savedDisplayName || '',
  })
  const [profileError, setProfileError] = useState('')

  const currentStep = ONBOARDING_STEPS[stepIndex]
  const totalSteps = ONBOARDING_STEPS.length
  const isFirstStep = stepIndex === 0
  const isLastStep = stepIndex === totalSteps - 1

  const handleDisplayNameChange = (value) => {
    setOnboardingData((prev) => ({ ...prev, displayName: value }))
    if (profileError) {
      setProfileError(validateDisplayName(value))
    }
  }

  const handleBack = () => {
    if (!isFirstStep) {
      setStepIndex((prev) => prev - 1)
    }
  }

  const handleContinue = () => {
    if (currentStep.key === 'profile') {
      const error = validateDisplayName(onboardingData.displayName)
      if (error) {
        setProfileError(error)
        return
      }
    }

    if (!isLastStep) {
      setStepIndex((prev) => prev + 1)
    }
  }

  const handleChooseFirstPet = () => {
    setDisplayName(onboardingData.displayName.trim())
    navigate(ROUTES.PET_SELECTION)
  }

  return (
    <OnboardingLayout
      currentStep={currentStep.id}
      totalSteps={totalSteps}
      stepTitle={currentStep.title}
      footer={
        <>
          <div>
            {!isFirstStep && (
              <SecondaryButton
                leftIcon={ArrowLeft}
                onClick={handleBack}
                className="w-full sm:w-auto"
              >
                Back
              </SecondaryButton>
            )}
          </div>

          {isLastStep ? (
            <PrimaryButton
              leftIcon={Sparkles}
              onClick={handleChooseFirstPet}
              className="w-full bg-gradient-to-r from-sky-500 via-blue-500 to-violet-500 font-semibold shadow-lg shadow-blue-500/20 hover:from-sky-400 hover:via-blue-400 hover:to-violet-400 sm:w-auto"
            >
              Choose Your First Pet
            </PrimaryButton>
          ) : (
            <PrimaryButton
              onClick={handleContinue}
              className="w-full bg-gradient-to-r from-sky-500 via-blue-500 to-violet-500 font-semibold shadow-lg shadow-blue-500/20 hover:from-sky-400 hover:via-blue-400 hover:to-violet-400 sm:w-auto"
            >
              <span className="inline-flex items-center gap-2">
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </PrimaryButton>
          )}
        </>
      }
    >
      {currentStep.key === 'welcome' && <StepWelcome />}
      {currentStep.key === 'how-it-works' && <StepHowItWorks />}
      {currentStep.key === 'profile' && (
        <StepProfile
          displayName={onboardingData.displayName}
          onChange={handleDisplayNameChange}
          error={profileError}
        />
      )}
      {currentStep.key === 'ready' && (
        <StepReady displayName={onboardingData.displayName} />
      )}
    </OnboardingLayout>
  )
}
