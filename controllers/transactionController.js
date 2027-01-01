
const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");

// CREATE TRANSACTION
exports.create = async (req, res) => {
    try {
        const { title, amount, type, category, date } = req.body;

        if (
            !title ||
            amount === undefined ||
            Number(amount) <= 0 ||
            !type ||
            !category
        ) {
            return res.status(400).json({
                success: false,
                status: false,
                message: "All required fields must be provided"
            });
        }

        const data = await Transaction.create({
            title: title.trim(),
            amount: Number(amount),
            type,
            category,
            ...(date && { date })
        });

        return res.status(201).json({
            success: true,
            status: true,
            message: "Transaction created successfully",
            data
        });

    } catch (err) {
        console.error("CREATE ERROR:", err);

        return res.status(500).json({
            success: false,
            status: false,
            message: err.message
        });
    }
};


// GET TRANSACTIONS
exports.get = async (req, res) => {
    try {
        const filter = {};
        const { type, category } = req.query;

        if (type) filter.type = type;
        if (category) filter.category = category;

        const data = await Transaction.find(filter)
            .sort({ date: -1 });

        return res.status(200).json({
            success: true,
            status: true,
            count: data.length,
            data
        });

    } catch (err) {
        console.error("GET ERROR:", err);

        return res.status(500).json({
            success: false,
            status: false,
            message: err.message
        });
    }
};


// DELETE TRANSACTION
exports.delete = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid transaction ID"
            });
        }

        const deletedData = await Transaction.findByIdAndDelete(id);

        if (!deletedData) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Transaction deleted successfully",
            data: deletedData
        });

    } catch (err) {
        console.error("DELETE ERROR:", err);

        return res.status(500).json({
            success: false,
            message: err.message
        });
    }
};


// UPDATE TRANSACTION
exports.update = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, amount, type, category, date } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid transaction ID"
            });
        }

        if (
            !title?.trim() ||
            amount === undefined ||
            !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0 ||
            !["income", "expense"].includes(type) ||
            !category?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid transaction details"
            });
        }

        const updatedData = await Transaction.findByIdAndUpdate(
            id,
            {
                title: title.trim(),
                amount: Number(amount),
                type,
                category: category.trim(),
                ...(date && { date })
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedData) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Transaction updated successfully",
            data: updatedData
        });

    } catch (err) {
        console.error("UPDATE ERROR:", err);

        return res.status(500).json({
            success: false,
            message: err.message
        });
    }
};


// ANALYTICS
exports.analytics = async (req, res) => {
    try {
        const rows = await Transaction.aggregate([
            {
                $group: {
                    _id: {
                        category: "$category",
                        type: "$type"
                    },
                    count: { $sum: 1 },
                    total: { $sum: "$amount" }
                }
            },
            {
                $sort: { total: -1 }
            }
        ]);

        const category = rows.map((r) => ({
            count: r.count,
            category: r._id.category,
            type: r._id.type,
            total: r.total
        }));

        const totals = (type) =>
            category
                .filter((c) => c.type === type)
                .reduce(
                    (a, c) => ({
                        total: a.total + c.total,
                        count: a.count + c.count
                    }),
                    { total: 0, count: 0 }
                );

        const income = totals("income");
        const expense = totals("expense");

        const round = (n) => Number(n.toFixed(2));

        return res.status(200).json({
            success: true,
            status: true,
            data: {
                summary: {
                    totalIncome: round(income.total),
                    totalExpense: round(expense.total),
                    netBalance: round(income.total - expense.total),
                    avgIncome: income.count
                        ? round(income.total / income.count)
                        : 0,
                    avgExpense: expense.count
                        ? round(expense.total / expense.count)
                        : 0
                },
                category
            }
        });

    } catch (err) {
        console.error("ANALYTICS ERROR:", err);

        return res.status(500).json({
            success: false,
            status: false,
            message: err.message
        });
    }
};
