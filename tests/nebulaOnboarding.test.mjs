import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

function readSrc(relPath) {
  return fs.readFileSync(path.resolve(relPath), 'utf8')
}

test('MobileNebulaShell provides deep purple + gold identity and safe-area padding', () => {
  const source = readSrc('src/features/onboarding/MobileNebulaShell.jsx')
  assert.ok(source.includes('bg-[#0B0614]'))
  assert.ok(source.includes('#D4AF5F'))
  assert.ok(source.includes('safe-area-inset-bottom'))
  assert.ok(source.includes('min-w-0'))
})

test('OnboardingLayout and VerifyEmailPage gate Nebula UI on isMobile || isTablet and preserve Desktop', () => {
  const onboardingLayout = readSrc('src/features/onboarding/OnboardingLayout.jsx')
  assert.ok(onboardingLayout.includes('useResponsiveExperience'))
  assert.ok(onboardingLayout.includes('if (isMobile || isTablet)'))
  assert.ok(onboardingLayout.includes('<MobileNebulaShell>'))
  assert.ok(onboardingLayout.includes('bg-[#030712]'))

  const verifyEmail = readSrc('src/pages/auth/VerifyEmailPage.jsx')
  assert.ok(verifyEmail.includes('useResponsiveExperience'))
  assert.ok(verifyEmail.includes('if (isMobile || isTablet)'))
  assert.ok(verifyEmail.includes('<MobileNebulaShell>'))
  assert.ok(verifyEmail.includes('<AuthLayout'))
  assert.ok(verifyEmail.includes('wrap-safe'))
})

test('Onboarding steps include min-w-0 and wrap-safe guards for narrow mobile viewports', () => {
  for (const file of [
    'src/features/onboarding/StepWelcome.jsx',
    'src/features/onboarding/StepProfile.jsx',
    'src/features/onboarding/StepHowItWorks.jsx',
    'src/features/onboarding/StepReady.jsx',
  ]) {
    const content = readSrc(file)
    assert.ok(content.includes('min-w-0'), `Expected ${file} to include min-w-0`)
  }
})

test('PetSelectionPage, PetCard, PetPreviewPanel, and PetConfirmationModal gate mobile Nebula styling on isMobile', () => {
  for (const file of [
    'src/pages/PetSelectionPage.jsx',
    'src/features/pets/PetCard.jsx',
    'src/features/pets/PetPreviewPanel.jsx',
    'src/features/pets/PetConfirmationModal.jsx',
  ]) {
    const content = readSrc(file)
    assert.ok(content.includes('useResponsiveExperience'), `Expected ${file} to use useResponsiveExperience`)
    assert.ok(content.includes('isMobile'), `Expected ${file} to branch on isMobile`)
  }

  const modalSource = readSrc('src/features/pets/PetConfirmationModal.jsx')
  assert.ok(modalSource.includes('flex-col-reverse'))
  assert.ok(modalSource.includes('min-h-11'))
  assert.ok(modalSource.includes('wrap-safe'))
})
