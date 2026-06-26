/**
 * pricing.js
 * Isolated Pricing Matrix Engine
 * Computes prices dynamically and updates DOM text nodes directly to avoid component reflows.
 */

(function () {
  'use strict';

  // Multi-dimensional configuration object/matrix
  const pricingMatrix = {
    tiers: {
      starter: { baseMonthlyUSD: 19 },
      pro: { baseMonthlyUSD: 49 },
      enterprise: { baseMonthlyUSD: 149 }
    },
    currencies: {
      USD: { symbol: '$', rate: 1.0, regionalTariff: 1.0 },
      EUR: { symbol: '€', rate: 0.92, regionalTariff: 0.95 },
      INR: { symbol: '₹', rate: 83.5, regionalTariff: 0.40 } // PPP multiplier makes it regional
    },
    billing: {
      monthly: { discount: 0.0, label: '/mo' },
      annual: { discount: 0.20, label: '/mo' } // 20% flat discount
    }
  };

  // Cache DOM references for pricing text nodes
  const priceElements = {
    starter: document.getElementById('price-starter'),
    pro: document.getElementById('price-pro'),
    enterprise: document.getElementById('price-enterprise')
  };

  const savingsElements = {
    starter: document.getElementById('savings-starter'),
    pro: document.getElementById('savings-pro'),
    enterprise: document.getElementById('savings-enterprise')
  };

  const billingLabels = {
    monthly: document.getElementById('label-monthly'),
    annual: document.getElementById('label-annual')
  };

  // Interactive controls
  const billingToggle = document.getElementById('billing-toggle');
  const currencySelect = document.getElementById('currency-select');

  // Internal state (independent of any global framework rendering state)
  let currentCurrency = 'USD';
  let currentBillingCycle = 'monthly';

  /**
   * Calculates the pricing dynamically based on the matrix.
   */
  function calculatePrice(tierKey, currencyKey, billingKey) {
    const base = pricingMatrix.tiers[tierKey].baseMonthlyUSD;
    const currencyConfig = pricingMatrix.currencies[currencyKey];
    const billingConfig = pricingMatrix.billing[billingKey];

    // Formula: Price = Base * CurrencyExchangeRate * RegionalTariff * (1 - Discount)
    const rawPrice = base * currencyConfig.rate * currencyConfig.regionalTariff * (1 - billingConfig.discount);
    
    // Round to standard clean values (e.g. nearest whole number)
    return Math.round(rawPrice);
  }

  /**
   * Updates only the localized DOM nodes containing the prices.
   * This prevents reflow/re-render of any parent containers.
   */
  function updatePricingDOM() {
    const symbol = pricingMatrix.currencies[currentCurrency].symbol;

    Object.keys(pricingMatrix.tiers).forEach(tierKey => {
      // 1. Calculate new monthly rate
      const monthlyRate = calculatePrice(tierKey, currentCurrency, currentBillingCycle);
      
      // 2. Direct DOM mutation of the price text node
      if (priceElements[tierKey]) {
        priceElements[tierKey].textContent = `${symbol}${monthlyRate}`;
      }

      // 3. Direct DOM mutation of the annual billing details
      if (savingsElements[tierKey]) {
        if (currentBillingCycle === 'annual') {
          const totalAnnualCost = monthlyRate * 12;
          savingsElements[tierKey].textContent = `Billed annually: ${symbol}${totalAnnualCost}/yr`;
          
          // Smoothly reveal
          savingsElements[tierKey].style.opacity = '1';
        } else {
          // Smoothly hide
          savingsElements[tierKey].style.opacity = '0';
        }
      }
    });

    // Update active label styles
    if (billingLabels.monthly && billingLabels.annual) {
      if (currentBillingCycle === 'monthly') {
        billingLabels.monthly.classList.add('active');
        billingLabels.annual.classList.remove('active');
      } else {
        billingLabels.monthly.classList.remove('active');
        billingLabels.annual.classList.add('active');
      }
    }
  }

  // Event listener: Billing Cycle Toggle
  if (billingToggle) {
    billingToggle.addEventListener('click', function () {
      const isChecked = billingToggle.getAttribute('aria-checked') === 'true';
      const nextCheckedState = !isChecked;

      billingToggle.setAttribute('aria-checked', nextCheckedState.toString());
      currentBillingCycle = nextCheckedState ? 'annual' : 'monthly';
      
      // Update accessibility labels
      billingToggle.setAttribute('aria-label', `Toggle billing cycle: currently ${currentBillingCycle === 'annual' ? 'Annual' : 'Monthly'}`);

      // Apply isolated price updates
      updatePricingDOM();
    });
  }

  // Event listener: Currency Select Dropdown
  if (currencySelect) {
    currencySelect.addEventListener('change', function (e) {
      currentCurrency = e.target.value;

      // Apply isolated price updates
      updatePricingDOM();
    });
  }

  // Initial calculation on load
  document.addEventListener('DOMContentLoaded', () => {
    updatePricingDOM();
  });

})();
