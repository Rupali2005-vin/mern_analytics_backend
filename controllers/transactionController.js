
const Transaction = require("../models/Transaction");

// CREATE TRANSACTION
exports.create = async (req, res) => {
    try {
        const { title, amount, type, category, date } = req.body;

        if (!title || amount === undefined || !type || !category) {
            return res.status(400).json({
                status: false,
                message: "All required fields must be provided"
            });
        }

        const data = await Transaction.create({
            title,
            amount,
            type,
            category,
            ...(date && { date })
        });

        res.status(201).json({
            status: true,
            message: "Transaction created successfully",
            data
        });

    } catch (err) {
        res.status(400).json({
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

        res.status(200).json({
            status: true,
            count: data.length,
            data
        });

    } catch (err) {
        res.status(500).json({
            status: false,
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

        res.status(200).json({
            status: true,
            data: {
                summary: {
                    totalIncome: round(income.total),
                    totalExpense: round(expense.total),

                    netBalance: round(
                        income.total - expense.total
                    ),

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
        res.status(500).json({
            status: false,
            message: err.message
        });
    }
};
