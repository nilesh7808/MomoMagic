package com.momohouse;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicLong;

public class OrderServer {
  private static final ObjectMapper JSON = new ObjectMapper();
  private static final AtomicLong ORDER_SEQUENCE = new AtomicLong(1001);
  private static final Map<Integer, Integer> PRICES = Map.of(1,189,2,199,3,249,4,149,5,229,6,169,7,219,8,99);

  public static void main(String[] args) throws IOException {
    int port = Integer.parseInt(System.getenv().getOrDefault("PORT", "8080"));
    HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
    server.createContext("/api/orders", OrderServer::handleOrder);
    server.createContext("/api/health", exchange -> respond(exchange, 200, "{\"status\":\"ok\"}"));
    server.setExecutor(Executors.newFixedThreadPool(8));
    server.start();
    System.out.println("Momo House API listening on http://localhost:" + port);
  }

  private static void handleOrder(HttpExchange exchange) throws IOException {
    cors(exchange);
    if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) { exchange.sendResponseHeaders(204, -1); return; }
    if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) { respond(exchange, 405, "{\"error\":\"Use POST to place an order\"}"); return; }
    try {
      JsonNode body = JSON.readTree(exchange.getRequestBody());
      if (body == null || !body.hasNonNull("customerName") || !body.hasNonNull("phone") || !body.has("items") || !body.get("items").isArray() || body.get("items").isEmpty()) {
        respond(exchange, 400, "{\"error\":\"Name, phone and at least one item are required\"}"); return;
      }
      int subtotal = 0;
      for (JsonNode item : body.get("items")) {
        int id = item.path("itemId").asInt(-1), quantity = item.path("quantity").asInt(0);
        if (!PRICES.containsKey(id) || quantity < 1 || quantity > 50) { respond(exchange, 400, "{\"error\":\"An order item or quantity is invalid\"}"); return; }
        subtotal += PRICES.get(id) * quantity;
      }
      String fulfillment = body.path("fulfillment").asText("Delivery");
      if (!"Delivery".equals(fulfillment) && !"Pickup".equals(fulfillment)) { respond(exchange, 400, "{\"error\":\"Choose delivery or pickup\"}"); return; }
      if ("Delivery".equals(fulfillment) && !body.hasNonNull("address")) { respond(exchange, 400, "{\"error\":\"Delivery address is required\"}"); return; }
      ObjectNode response = JSON.createObjectNode();
      response.put("orderNumber", "MH" + ORDER_SEQUENCE.getAndIncrement());
      response.put("status", "received");
      response.put("total", subtotal + ("Delivery".equals(fulfillment) && subtotal < 499 ? 30 : 0));
      response.put("createdAt", Instant.now().toString());
      System.out.println("Received order " + response.get("orderNumber").asText() + " for " + body.path("customerName").asText());
      respond(exchange, 201, JSON.writeValueAsString(response));
    } catch (Exception exception) {
      respond(exchange, 400, "{\"error\":\"Order could not be read\"}");
    }
  }

  private static void cors(HttpExchange exchange) {
    exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
    exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "POST, OPTIONS, GET");
    exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");
  }

  private static void respond(HttpExchange exchange, int status, String content) throws IOException {
    exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
    byte[] bytes = content.getBytes(StandardCharsets.UTF_8);
    exchange.sendResponseHeaders(status, bytes.length);
    try (var stream = exchange.getResponseBody()) { stream.write(bytes); }
  }
}
