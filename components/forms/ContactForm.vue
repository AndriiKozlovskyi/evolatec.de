<template>
  <form
    @submit.prevent="handleSubmit"
    name="contact-form"
    data-netlify="true"
    netlify
    data-netlify-honeypot="bot-field"
    method="POST"
    class="space-y-4"
    novalidate
  >
    <!-- Required by Netlify for AJAX form submissions -->
    <input type="hidden" name="form-name" value="contact-form" />

    <!-- Name + Email side by side on sm+ -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label for="name" class="block text-sm font-bold text-on-surface mb-1.5">Name *</label>
        <input
          id="name"
          name="name"
          v-model="form.name"
          type="text"
          required
          autocomplete="name"
          :placeholder="t.namePlaceholder"
          :class="inputClass('name')"
          @input="clearError('name')"
        />
        <p v-if="fieldErrors.name" role="alert" class="mt-1.5 text-xs text-red-600 flex items-center gap-1">
          <span translate="no" class="notranslate material-symbols-outlined text-sm leading-none">error</span>
          {{ fieldErrors.name }}
        </p>
      </div>

      <div>
        <label for="email" class="block text-sm font-bold text-on-surface mb-1.5">E-Mail *</label>
        <input
          id="email"
          name="email"
          v-model="form.email"
          type="email"
          required
          autocomplete="email"
          inputmode="email"
          :placeholder="t.emailPlaceholder"
          :class="inputClass('email')"
          @input="clearError('email')"
        />
        <p v-if="fieldErrors.email" role="alert" class="mt-1.5 text-xs text-red-600 flex items-center gap-1">
          <span translate="no" class="notranslate material-symbols-outlined text-sm leading-none">error</span>
          {{ fieldErrors.email }}
        </p>
      </div>
    </div>

    <!-- Service Selection -->
    <div>
      <label for="service" class="block text-sm font-bold text-on-surface mb-1.5">{{ t.serviceLabel }} *</label>
      <select
        id="service"
        name="service"
        v-model="form.service"
        required
        :class="[inputClass('service'), 'bg-white']"
        @change="clearError('service')"
      >
        <option value="">{{ t.choose }}</option>
        <!-- values stay German so Netlify submissions look the same in both languages -->
        <option v-for="opt in t.services" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
      </select>
      <p v-if="fieldErrors.service" role="alert" class="mt-1.5 text-xs text-red-600 flex items-center gap-1">
        <span translate="no" class="notranslate material-symbols-outlined text-sm leading-none">error</span>
        {{ fieldErrors.service }}
      </p>
    </div>

    <!-- Message (optional) -->
    <div>
      <label for="message" class="block text-sm font-bold text-on-surface mb-1.5">
        {{ t.messageLabel }} <span class="font-normal text-on-surface-variant">(optional)</span>
      </label>
      <textarea
        id="message"
        name="message"
        v-model="form.message"
        :placeholder="t.messagePlaceholder"
        rows="4"
        class="w-full px-4 py-2.5 rounded-lg border border-surface-container-high focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 text-on-surface placeholder:text-on-surface-variant resize-none text-base"
      ></textarea>
    </div>

    <!-- Honeypot — hidden from real users, bots fill it -->
    <div class="hidden" aria-hidden="true">
      <label for="bot-field">Do not fill</label>
      <input id="bot-field" name="bot-field" v-model="form.botField" type="text" tabindex="-1" autocomplete="off" />
    </div>

    <!-- Privacy checkbox -->
    <div>
      <div class="flex items-start gap-3">
        <input
          id="privacy"
          name="privacy"
          v-model="form.privacy"
          type="checkbox"
          required
          :class="[
            'w-5 h-5 rounded text-primary focus:ring-primary mt-0.5 cursor-pointer flex-shrink-0',
            fieldErrors.privacy ? 'border-2 border-red-400' : 'border-surface-container-high',
          ]"
          @change="clearError('privacy')"
        />
        <label for="privacy" class="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
          {{ t.privacyBefore }}
          <a :href="isEnglish ? '/en/privacy-policy' : '/datenschutz'" class="text-primary font-semibold hover:underline">{{ t.privacyLink }}</a>. *
        </label>
      </div>
      <p v-if="fieldErrors.privacy" role="alert" class="mt-1.5 text-xs text-red-600 flex items-center gap-1">
        <span translate="no" class="notranslate material-symbols-outlined text-sm leading-none">error</span>
        {{ fieldErrors.privacy }}
      </p>
    </div>

    <!-- Consent notice — shown instead of the submit button until user makes a cookie choice -->
    <div
      v-if="!hasConsented"
      class="flex items-start gap-2.5 p-3.5 rounded-xl bg-primary/5 border border-primary/15 cursor-pointer"
      @click="focusBanner"
    >
      <span translate="no" class="notranslate material-symbols-outlined text-primary text-lg flex-shrink-0 mt-0.5">cookie</span>
      <p class="text-xs text-on-surface-variant leading-relaxed">
        {{ t.consentBefore }}
        <button type="button" @click.stop="focusBanner" class="text-primary font-semibold underline underline-offset-2">{{ t.consentLink }}</button>
        {{ t.consentAfter }}
      </p>
    </div>

    <BaseButton
      v-else
      variant="primary"
      size="md"
      class="w-full"
      type="submit"
      :disabled="isSubmitting || !isFormFillable"
    >
      {{ isSubmitting ? t.sending : t.submit }}
    </BaseButton>

    <!-- Success Message -->
    <div
      v-if="submitSuccess"
      role="status"
      class="p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 flex items-start gap-2 text-sm"
    >
      <span translate="no" class="notranslate material-symbols-outlined text-lg flex-shrink-0">check_circle</span>
      <span>{{ t.success }}</span>
    </div>

    <!-- Error Message -->
    <div
      v-if="submitError"
      role="alert"
      class="p-3 bg-error/10 border border-error/30 rounded-lg text-error flex items-start gap-2 text-sm"
    >
      <span translate="no" class="notranslate material-symbols-outlined text-lg flex-shrink-0">error</span>
      <span>{{ errorMessage }}</span>
    </div>
  </form>
</template>

<script setup lang="ts">
const { hasConsented, focusBanner } = useCookieConsent();
const { isEnglish } = useLanguageSwitcher();

const TEXT = {
  de: {
    namePlaceholder: 'Ihr Name',
    emailPlaceholder: 'ihre.email@beispiel.de',
    serviceLabel: 'Was interessiert Sie?',
    choose: '-- Bitte wählen --',
    services: [
      { value: 'landingpage', label: 'Landingpage' },
      { value: 'firmenwebsite', label: 'Firmenwebsite' },
      { value: 'online-shop', label: 'Online Shop' },
      { value: 'seo', label: 'SEO Optimierung' },
      { value: 'google-ads', label: 'Google Ads' },
      { value: 'beratung', label: 'Kostenlose Beratung' },
    ],
    messageLabel: 'Nachricht',
    messagePlaceholder: 'Erzählen Sie uns kurz von Ihrem Projekt...',
    privacyBefore: 'Ich akzeptiere die',
    privacyLink: 'Datenschutzerklärung',
    consentBefore: 'Bitte legen Sie zunächst Ihre',
    consentLink: 'Cookie-Einstellungen',
    consentAfter: 'fest, bevor Sie das Formular absenden.',
    submit: 'Anfrage senden',
    sending: 'Wird gesendet…',
    success: 'Vielen Dank! Wir melden uns innerhalb von 24 Stunden.',
    errNameRequired: 'Bitte geben Sie Ihren Namen ein.',
    errNameShort: 'Der Name muss mindestens 2 Zeichen lang sein.',
    errEmailRequired: 'Bitte geben Sie Ihre E-Mail-Adresse ein.',
    errEmailInvalid: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
    errService: 'Bitte wählen Sie ein Thema aus.',
    errPrivacy: 'Bitte akzeptieren Sie die Datenschutzerklärung.',
    errSubmit: 'Etwas ist schiefgelaufen. Bitte erneut versuchen oder direkt schreiben.',
  },
  en: {
    namePlaceholder: 'Your name',
    emailPlaceholder: 'your.email@example.com',
    serviceLabel: 'What are you interested in?',
    choose: '-- Please select --',
    services: [
      { value: 'landingpage', label: 'Landing Page' },
      { value: 'firmenwebsite', label: 'Business Website' },
      { value: 'online-shop', label: 'Online Shop' },
      { value: 'seo', label: 'SEO Optimization' },
      { value: 'google-ads', label: 'Google Ads' },
      { value: 'beratung', label: 'Free Consultation' },
    ],
    messageLabel: 'Message',
    messagePlaceholder: 'Tell us briefly about your project...',
    privacyBefore: 'I accept the',
    privacyLink: 'Privacy Policy',
    consentBefore: 'Please set your',
    consentLink: 'cookie preferences',
    consentAfter: 'before submitting the form.',
    submit: 'Send Enquiry',
    sending: 'Sending…',
    success: "Thank you! We'll get back to you within 24 hours.",
    errNameRequired: 'Please enter your name.',
    errNameShort: 'Your name must be at least 2 characters long.',
    errEmailRequired: 'Please enter your email address.',
    errEmailInvalid: 'Please enter a valid email address.',
    errService: 'Please choose a topic.',
    errPrivacy: 'Please accept the Privacy Policy.',
    errSubmit: 'Something went wrong. Please try again or email us directly.',
  },
};
const t = computed(() => (isEnglish.value ? TEXT.en : TEXT.de));

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const BASE_INPUT = 'w-full px-4 py-2.5 rounded-lg border focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200 text-on-surface placeholder:text-on-surface-variant text-base';

const form = ref({
  name: '',
  email: '',
  service: '',
  message: '',
  privacy: false,
  botField: '',
});

const isSubmitting = ref(false);
const submitSuccess = ref(false);
const submitError = ref(false);
const errorMessage = ref('');
const fieldErrors = ref<Record<string, string>>({});

const isFormFillable = computed(() =>
  form.value.name.trim() !== '' &&
  form.value.email.trim() !== '' &&
  form.value.service !== '' &&
  form.value.privacy
);

function inputClass(field: string): string {
  return `${BASE_INPUT} ${fieldErrors.value[field] ? 'border-red-400 focus:ring-red-400' : 'border-surface-container-high focus:ring-primary'}`;
}

function clearError(field: string) {
  if (fieldErrors.value[field]) {
    const { [field]: _, ...rest } = fieldErrors.value;
    fieldErrors.value = rest;
  }
}

function validate(): boolean {
  const errors: Record<string, string> = {};

  if (!form.value.name.trim()) {
    errors.name = t.value.errNameRequired;
  } else if (form.value.name.trim().length < 2) {
    errors.name = t.value.errNameShort;
  }

  if (!form.value.email.trim()) {
    errors.email = t.value.errEmailRequired;
  } else if (!EMAIL_RE.test(form.value.email.trim())) {
    errors.email = t.value.errEmailInvalid;
  }

  if (!form.value.service) {
    errors.service = t.value.errService;
  }

  if (!form.value.privacy) {
    errors.privacy = t.value.errPrivacy;
  }

  fieldErrors.value = errors;
  return Object.keys(errors).length === 0;
}

const handleSubmit = async () => {
  if (form.value.botField) return; // honeypot: silently ignore bots
  if (!validate()) return;

  isSubmitting.value = true;
  submitSuccess.value = false;
  submitError.value = false;
  errorMessage.value = '';

  try {
    const body = new URLSearchParams({
      'form-name': 'contact-form',
      'bot-field': form.value.botField,
      name: form.value.name,
      email: form.value.email,
      service: form.value.service,
      message: form.value.message,
      privacy: String(form.value.privacy),
    });

    await $fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    submitSuccess.value = true;
    form.value = { name: '', email: '', service: '', message: '', privacy: false, botField: '' };
    fieldErrors.value = {};
    setTimeout(() => { submitSuccess.value = false; }, 6000);
  } catch {
    submitError.value = true;
    errorMessage.value = t.value.errSubmit;
  } finally {
    isSubmitting.value = false;
  }
};
</script>
