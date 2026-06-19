/**
 * Shared utility for booking-related calculations.
 */

import { getHoursFromKarachiNow } from './dateUtils';

/**
 * Calculates refund details based on time remaining until check-in and hotel settings.
 * 
 * @param {Object} booking - The booking object (must have checkIn, totalPrice, paymentStatus)
 * @param {Object} settings - Hotel settings (refundTier1Hours, refundTier1Deduction, etc.)
 * @returns {Object} - Refund breakdown { deductionPercent, deductionAmount, refundAmount, message }
 */
export const calculateRefund = (booking, settings) => {
    if (!booking || !settings) return null;

    const diffHours = getHoursFromKarachiNow(booking.checkIn);

    let deductionPercent = 0;
    let message = "You will receive a full refund.";

    // If already in the past, or very close to it (e.g. less than 24h as per original logic)
    // but the settings define specific tiers, so we follow settings.

    if (booking.paymentStatus === 'paid') {
        if (diffHours <= 0) {
            deductionPercent = 100;
            message = "Check-in time has passed. No refund available.";
        } else if (diffHours <= settings.refundTier2Hours) {
            deductionPercent = settings.refundTier2Deduction;
            message = `Within ${settings.refundTier2Hours}h of check-in. ${deductionPercent}% deduction applies.`;
        } else if (diffHours <= settings.refundTier1Hours) {
            deductionPercent = settings.refundTier1Deduction;
            message = `Within ${settings.refundTier1Hours}h of check-in. ${deductionPercent}% deduction applies.`;
        }
    } else {
        message = "No payment was made for this booking (Pay at Hotel). No refund or deduction required.";
        return {
            deductionPercent: 0,
            deductionAmount: 0,
            refundAmount: 0,
            message
        };
    }

    const deductionAmount = (booking.totalPrice * deductionPercent) / 100;
    const refundAmount = booking.totalPrice - deductionAmount;

    return {
        deductionPercent,
        deductionAmount,
        refundAmount,
        message
    };
};
