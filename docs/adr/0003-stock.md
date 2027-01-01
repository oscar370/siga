# Stock

## Status

Accepted

## Context

The user needs to be able to see the quantity of a material in a warehouse and its associated lot.

## Decision

Quantities live in the `movement` table:

```dbml
Table movement {
  id integer [pk]
  quantity integer [not null]
  date timestamp [not null]
  lot_id int [ref: > lot.id, not null]
  document_id int [ref: > document.id, not null]
  warehouse_id int [ref: > warehouse.id, not null]
}
```

This table contains the quantity that will affect the balance: `quantity`. This value can be positive or negative; a negative value subtracts from the balance.

Movements are the source of truth, so they are never edited or deleted. If a correction is required, another movement must be created.

The balance is stored rather than calculated, so the business can keep scaling in transactions without hurting stock retrieval time.

The balance can be negative. A negative balance is a sign of incorrect movements; it is allowed so that operations can continue while the user decides the best time to resolve the discrepancy.

The `balance` table:

```dbml
Table balance {
  id integer [pk]
  quantity integer [not null]
  warehouse_id int [ref: > warehouse.id, not null]
  lot_id int [ref: > lot.id, not null]

  Indexes {
    (warehouse_id, lot_id) [name: "idx_balance_warehouse_id_lot_id", unique]
  }
}
```

## Consequences

- Positive: transactions can grow without increasing the balance query time.
- Negative: the `balance` has to be updated with every `movement`; transactions must be used and the row must be locked to avoid race conditions.
