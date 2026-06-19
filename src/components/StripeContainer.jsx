import React from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';

// Use the publishable key from environment variables or hardcoded for now as per user provision
const stripePromise = loadStripe('pk_test_51SiG5T8AUChG6JiaqOrSiB8iEq4BqAJ5L2jKTmbR7jFwPpxAHrdhtBxAxEF9k6cmYKlakxBOjjUsZkwHarDdppZB00r3WY1OQa');

const StripeContainer = ({ children }) => {
    return (
        <Elements stripe={stripePromise}>
            {children}
        </Elements>
    );
};

export default StripeContainer;
