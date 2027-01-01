# Website forms: Web3Forms migration

Preview only until the owner approves publication.

Web3Forms Free supports unlimited forms and 250 submissions per account per month. It stores submissions for three years by default. File attachments require a paid plan; none of the current website forms collect files.

## Setup

1. At https://web3forms.com/, create a free access key for service@truefixauto.co.
2. Create a second free access key for fleet@truefixauto.co. One free Web3Forms account supports linked email addresses, or each address can create its own free key.
3. Find both key emails in truefixautollc@gmail.com, including labels and spam.
4. Put the public access keys in _data/forms.yml:
   - recipients.service.access_key
   - recipients.fleet.access_key
5. Optionally shorten submission retention in Web3Forms and update privacy-policy.html to match.
6. Build and review the preview. Publish only after the owner approves.

Until a key is added, the corresponding forms display the call and booking fallback.

## Routing and controls

- Fleet Hub goes to fleet@truefixauto.co.
- Contact, Careers, Toolbox suggestions, Quick Questions, and Garage Club claims go to service@truefixauto.co.
- Each form has its own enabled setting under forms in _data/forms.yml. Set it to false to disable only that form.
- A failed submission shows Call (719) 877-3191 and Book online beside that form and preserves the entered information.
- Without JavaScript, successful submissions redirect to the noindex form-received.html confirmation page.
- Garage Club claims without JavaScript are sent from terms.html and marked unverified. The shop must verify those claims manually under the existing prize rules.

## Cache versions

js/forms-down.js is now the shared form handler (v5). The other changed scripts are js/fleet-page.js (v19), js/garage-club.js (v28), and js/toolbox.js (v3).
