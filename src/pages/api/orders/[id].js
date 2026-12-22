import { requireUser } from "../../../lib/request-auth";

const ORDERS = {
  o1: { id: "o1", userId: "u1", item: "Admin audit report" },
  o2: { id: "o2", userId: "u2", item: "Starter plan" },
};

export default function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const payload = requireUser(req, res);
  if (!payload) return;
  const order = ORDERS[String(req.query.id)];
  if (!order) return res.status(404).json({ error: "Order not found" });
  if (order.userId !== payload.sub && payload.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }
  return res.status(200).json({ order });
}
