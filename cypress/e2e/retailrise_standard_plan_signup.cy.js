const visibleText = (element) =>
  [element.innerText, element.value, element.getAttribute('aria-label')]
    .filter(Boolean)
    .join(' ')
    .trim();

const findVisibleElementByText = ($elements, labelPattern) =>
  [...$elements].find((element) => labelPattern.test(visibleText(element)));

const clickVisibleByText = (selector, labelPattern) => {
  cy.get(selector)
    .filter(':visible')
    .then(($elements) => {
      const match = findVisibleElementByText($elements, labelPattern);

      expect(match, `visible ${selector} matching ${labelPattern}`).to.exist;
      cy.wrap(match).scrollIntoView().click({ force: true });
    });
};

const clickVisibleByTextIfPresent = (selector, labelPattern) => {
  cy.get(selector)
    .filter(':visible')
    .then(($elements) => {
      const match = findVisibleElementByText($elements, labelPattern);

      if (!match) {
        cy.log(`Skipped ${labelPattern}; no visible control found`);
        return;
      }

      cy.wrap(match).scrollIntoView().click({ force: true });
    });
};

const clickCtaForPlan = (planPattern, ctaPattern) => {
  cy.get('body').then(($body) => {
    const planHeading = [...$body.find('*:visible')].find((element) =>
      planPattern.test(visibleText(element)),
    );

    expect(planHeading, `plan matching ${planPattern}`).to.exist;

    const planCard = Cypress.$(planHeading)
      .parents()
      .toArray()
      .find((parent) =>
        Cypress.$(parent)
          .find('a:visible, button:visible')
          .toArray()
          .some((element) => ctaPattern.test(visibleText(element))),
      );

    expect(planCard, `card for ${planPattern}`).to.exist;

    const cta = Cypress.$(planCard)
      .find('a:visible, button:visible')
      .toArray()
      .find((element) => ctaPattern.test(visibleText(element)));

    expect(cta, `CTA matching ${ctaPattern}`).to.exist;
    cy.wrap(cta).scrollIntoView().click({ force: true });
  });
};

const firstVisibleSelector = ($body, selectors) =>
  selectors.find((selector) => $body.find(selector).filter(':visible').length);

const typeIntoField = (selectors, value, fieldName, options = {}) => {
  cy.get('body').then(($body) => {
    const selector = firstVisibleSelector($body, selectors);

    expect(selector, `selector for ${fieldName}`).to.exist;

    cy.get(selector)
      .filter(':visible')
      .first()
      .scrollIntoView()
      .should('be.enabled')
      .clear({ force: true })
      .type(value, { force: true, log: options.log !== false });
  });
};

const typeIntoFieldIfPresent = (selectors, value, fieldName, options = {}) => {
  cy.get('body').then(($body) => {
    const selector = firstVisibleSelector($body, selectors);

    if (!selector) {
      cy.log(`Skipped ${fieldName}; no matching visible field found`);
      return;
    }

    cy.get(selector)
      .filter(':visible')
      .first()
      .scrollIntoView()
      .should('be.enabled')
      .clear({ force: true })
      .type(value, { force: true, log: options.log !== false });
  });
};

const setTextOrSelectField = (
  selectors,
  value,
  optionPattern,
  fieldName,
) => {
  cy.get('body').then(($body) => {
    const selector = firstVisibleSelector($body, selectors);

    expect(selector, `selector for ${fieldName}`).to.exist;

    cy.get(selector)
      .filter(':visible')
      .first()
      .scrollIntoView()
      .should('be.enabled')
      .then(($field) => {
        const tagName = $field.prop('tagName').toLowerCase();

        if (tagName === 'select') {
          const option = [...$field.find('option')].find((item) =>
            optionPattern.test(visibleText(item)),
          );

          expect(option, `option for ${fieldName}`).to.exist;
          cy.wrap($field).select(option.value || option.innerText, {
            force: true,
          });
          return;
        }

        cy.wrap($field).click({ force: true });

        if ($field.is('input, textarea')) {
          cy.wrap($field).clear({ force: true }).type(value, { force: true });
        }

        cy.get('body').then(($updatedBody) => {
          const option = findVisibleElementByText(
            $updatedBody.find('[role="option"], li, button, div').filter(':visible'),
            optionPattern,
          );

          if (option) {
            cy.wrap(option).click({ force: true });
          }
        });
      });
  });
};

const fieldSelectors = {
  nin: [
    'input[name="nin"]',
    'input[name="NIN"]',
    'input[name*="nin"]',
    'input[name*="national"]',
    '#nin',
    '#NIN',
    'input[id*="nin"]',
    'input[id*="national"]',
    'input[placeholder*="NIN"]',
    'input[placeholder*="nin"]',
    'input[placeholder*="National"]',
    'input[placeholder*="national"]',
    'input[aria-label*="NIN"]',
    'input[aria-label*="nin"]',
    'input[aria-label*="National"]',
    'input[aria-label*="national"]',
  ],
  firstName: [
    'input[name="firstName"]',
    'input[name="first_name"]',
    '#firstName',
    '#first-name',
    'input[autocomplete="given-name"]',
    'input[placeholder*="First name"]',
    'input[placeholder*="first name"]',
    'input[placeholder*="First Name"]',
  ],
  lastName: [
    'input[name="lastName"]',
    'input[name="last_name"]',
    '#lastName',
    '#last-name',
    'input[autocomplete="family-name"]',
    'input[placeholder*="Last name"]',
    'input[placeholder*="last name"]',
    'input[placeholder*="Last Name"]',
  ],
  email: [
    'input[type="email"]',
    'input[name="email"]',
    '#email',
    'input[autocomplete="email"]',
    'input[placeholder*="Email"]',
    'input[placeholder*="email"]',
  ],
  phone: [
    'input[name="phone"]',
    'input[name="phoneNumber"]',
    'input[name="phone_number"]',
    '#phone',
    '#phoneNumber',
    '#phone-number',
    'input[type="tel"]',
    'input[autocomplete="tel"]',
    'input[placeholder*="Phone"]',
    'input[placeholder*="phone"]',
  ],
  alternatePhone: [
    'input[name="alternatePhone"]',
    'input[name="alternate_phone"]',
    'input[name="secondaryPhone"]',
    'input[name="secondary_phone"]',
    '#alternatePhone',
    '#alternate-phone',
    '#secondaryPhone',
    '#secondary-phone',
    'input[placeholder*="Alternate phone"]',
    'input[placeholder*="alternate phone"]',
    'input[placeholder*="Secondary phone"]',
    'input[placeholder*="secondary phone"]',
  ],
  companyName: [
    'input[name="companyName"]',
    'input[name="company_name"]',
    'input[name="businessName"]',
    'input[name="business_name"]',
    '#companyName',
    '#company-name',
    '#businessName',
    '#business-name',
    'input[placeholder*="Company"]',
    'input[placeholder*="company"]',
    'input[placeholder*="Business"]',
    'input[placeholder*="business"]',
  ],
  tin: [
    'input[name="tin"]',
    'input[name="TIN"]',
    '#tin',
    '#TIN',
    'input[placeholder*="TIN"]',
    'input[placeholder*="tin"]',
    'input[aria-label*="TIN"]',
  ],
  buildingNumber: [
    'input[name="buildingNumber"]',
    'input[name="building_number"]',
    'input[name="houseNumber"]',
    'input[name="house_number"]',
    '#buildingNumber',
    '#building-number',
    '#houseNumber',
    '#house-number',
    'input[placeholder*="Building"]',
    'input[placeholder*="building"]',
    'input[placeholder*="House"]',
    'input[placeholder*="house"]',
  ],
  streetAddress: [
    'input[name="streetAddress"]',
    'input[name="street_address"]',
    'input[name="address"]',
    '#streetAddress',
    '#street-address',
    '#address',
    'input[autocomplete="street-address"]',
    'input[placeholder*="Street"]',
    'input[placeholder*="street"]',
    'input[placeholder*="Address"]',
    'input[placeholder*="address"]',
    'textarea[name="address"]',
    'textarea[placeholder*="Address"]',
    'textarea[placeholder*="address"]',
  ],
  city: [
    'input[name="city"]',
    '#city',
    'input[autocomplete="address-level2"]',
    'input[placeholder*="City"]',
    'input[placeholder*="city"]',
  ],
  country: [
    'select[name="country"]',
    'input[name="country"]',
    '#country',
    '[role="combobox"][name="country"]',
    '[aria-label*="Country"]',
    'input[autocomplete="country-name"]',
    'input[placeholder*="Country"]',
    'input[placeholder*="country"]',
  ],
  state: [
    'select[name="state"]',
    'select[name="region"]',
    'input[name="state"]',
    'input[name="region"]',
    '#state',
    '#region',
    '[role="combobox"][name="state"]',
    '[role="combobox"][name="region"]',
    '[aria-label*="State"]',
    '[aria-label*="Region"]',
    'input[autocomplete="address-level1"]',
    'input[placeholder*="State"]',
    'input[placeholder*="state"]',
    'input[placeholder*="Region"]',
    'input[placeholder*="region"]',
  ],
  postalCode: [
    'input[name="zip"]',
    'input[name="postalCode"]',
    'input[name="postal_code"]',
    '#zip',
    '#postalCode',
    '#postal-code',
    'input[autocomplete="postal-code"]',
    'input[placeholder*="ZIP"]',
    'input[placeholder*="Zip"]',
    'input[placeholder*="Postal"]',
    'input[placeholder*="postal"]',
  ],
  password: [
    'input[name="password"]',
    '#password',
    'input[type="password"]',
    'input[autocomplete="new-password"]',
    'input[placeholder*="Password"]',
    'input[placeholder*="password"]',
  ],
  confirmPassword: [
    'input[name="confirmPassword"]',
    'input[name="confirm_password"]',
    'input[name="password_confirmation"]',
    '#confirmPassword',
    '#confirm-password',
    'input[placeholder*="Confirm password"]',
    'input[placeholder*="confirm password"]',
    'input[placeholder*="Confirm Password"]',
  ],
};

describe('RetailRise Standard plan signup flow', () => {
  it('starts from the website and completes the Standard plan registration form', () => {
    const uniqueId = Date.now();
    const signup = {
      startUrl: Cypress.env('RETAILRISE_START_URL') || 'https://retailrise.africa',
      nin: Cypress.env('SIGNUP_NIN') || '12345678901',
      firstName: Cypress.env('SIGNUP_FIRST_NAME') || 'RetailRise',
      lastName: Cypress.env('SIGNUP_LAST_NAME') || 'Tester',
      email:
        Cypress.env('SIGNUP_EMAIL') ||
        `retailrise.standard+${uniqueId}@example.com`,
      phone: Cypress.env('SIGNUP_PHONE') || '08012345678',
      alternatePhone: Cypress.env('SIGNUP_ALTERNATE_PHONE') || '08087654321',
      companyName:
        Cypress.env('SIGNUP_COMPANY_NAME') ||
        `RetailRise Standard ${uniqueId}`,
      tin: Cypress.env('SIGNUP_TIN') || '12345678-0001',
      buildingNumber: Cypress.env('SIGNUP_BUILDING_NUMBER') || '12',
      streetAddress: Cypress.env('SIGNUP_STREET_ADDRESS') || 'Test Street',
      city: Cypress.env('SIGNUP_CITY') || 'Ikeja',
      country: Cypress.env('SIGNUP_COUNTRY') || 'Nigeria',
      state: Cypress.env('SIGNUP_STATE') || 'Lagos',
      postalCode: Cypress.env('SIGNUP_POSTAL_CODE') || '100001',
      password:
        Cypress.env('SIGNUP_PASSWORD') ||
        `RetailRiseStandard${uniqueId}!`,
    };

    cy.visit(signup.startUrl);

    clickVisibleByText('a, button', /get started/i);
    clickCtaForPlan(/^standard$/i, /get started free/i);
    clickVisibleByText('a, button', /create an account/i);

    typeIntoFieldIfPresent(fieldSelectors.nin, signup.nin, 'NIN');
    clickVisibleByTextIfPresent(
      'button, input[type="submit"]',
      /verify nin|verify/i,
    );

    typeIntoField(fieldSelectors.firstName, signup.firstName, 'first name');
    typeIntoField(fieldSelectors.lastName, signup.lastName, 'last name');
    typeIntoField(fieldSelectors.email, signup.email, 'email address');
    typeIntoField(fieldSelectors.phone, signup.phone, 'phone number');
    typeIntoField(
      fieldSelectors.alternatePhone,
      signup.alternatePhone,
      'alternate phone number',
    );
    typeIntoField(fieldSelectors.companyName, signup.companyName, 'company name');
    typeIntoField(fieldSelectors.tin, signup.tin, 'TIN number');
    typeIntoField(
      fieldSelectors.buildingNumber,
      signup.buildingNumber,
      'building number',
    );
    typeIntoField(
      fieldSelectors.streetAddress,
      signup.streetAddress,
      'street address',
    );
    typeIntoField(fieldSelectors.city, signup.city, 'city');
    setTextOrSelectField(
      fieldSelectors.country,
      signup.country,
      new RegExp(`^${signup.country}$`, 'i'),
      'country',
    );
    setTextOrSelectField(
      fieldSelectors.state,
      signup.state,
      new RegExp(`^${signup.state}$`, 'i'),
      'state',
    );
    typeIntoField(fieldSelectors.postalCode, signup.postalCode, 'postal code');
    typeIntoField(fieldSelectors.password, signup.password, 'password', {
      log: false,
    });
    typeIntoField(
      fieldSelectors.confirmPassword,
      signup.password,
      'confirm password',
      { log: false },
    );
  });
});
