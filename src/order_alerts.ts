import { Database } from "sqlite";

import { getPendingOrders, PendingOrder } from "./queries/order_queries";
import { escapeSlackText, sendSlackMessage } from "./slack";

const ALERT_CHANNEL = "#order-alerts";
const PENDING_THRESHOLD_DAYS = 3;
// Slack truncates very long messages, so large alerts are split up
const ORDERS_PER_MESSAGE = 40;

function formatOrder(order: PendingOrder): string {
  const name = escapeSlackText(order.customer_name);
  const phone = escapeSlackText(order.phone || "no phone on file");
  const orderNumber = escapeSlackText(order.order_number);
  const days = Math.floor(order.days_since_created);
  return `• ${name} (${phone}): order ${orderNumber}, pending ${days} days`;
}

/** Alerts Slack about orders pending too long. Returns how many were found. */
export async function sendPendingOrderAlerts(db: Database): Promise<number> {
  const orders = await getPendingOrders(db, PENDING_THRESHOLD_DAYS);

  for (let i = 0; i < orders.length; i += ORDERS_PER_MESSAGE) {
    const lines = orders.slice(i, i + ORDERS_PER_MESSAGE).map(formatOrder);
    const header = `*Orders pending more than ${PENDING_THRESHOLD_DAYS} days* (${orders.length} total)`;
    await sendSlackMessage(ALERT_CHANNEL, [header, ...lines].join("\n"));
  }

  return orders.length;
}
