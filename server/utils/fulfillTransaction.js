import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

/** Credit a user for a paid transaction. Safe to call more than once. */
export const fulfillTransaction = async (transactionId) => {
    const transaction = await Transaction.findOne({ _id: transactionId, isPaid: false });
    if (!transaction) {
        return { fulfilled: false, reason: "not_found_or_already_paid" };
    }

    await User.updateOne({ _id: transaction.userId }, { $inc: { credits: transaction.credits } });
    transaction.isPaid = true;
    await transaction.save();

    return { fulfilled: true, credits: transaction.credits };
};
