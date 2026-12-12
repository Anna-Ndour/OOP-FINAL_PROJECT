# Object-Oriented Programming — DAUST Fall 2026

# Final Project — Worked Example: DAUST Library Lending

This document is a **complete model** of what your group hands in, built on a small project: an app the DAUST library uses to lend books and laptops. Each section below is a model of one file of your `docs/` folder, followed by the code.

How to use it:

- **Read it once from top to bottom** before you start: its sections follow the files of your `docs/` folder, then the code.
- **Copy the structure, not the content.** Your project has its own actors, rules and classes.
- **Your project should be about this size:** 2 to 4 actors, 2 or 3 use cases per member, 10 to 15 classes. This example has 2 actors, 6 use cases (3 diagrams of 2) and 13 classes and interfaces, in about 400 lines of TypeScript.

All the code below compiles with no errors in strict mode, with the TypeScript settings of the Vite template, and the scenario at the end of section 6 runs.

---

## 0. The Project in Three Sentences (start of `README.md`)

> **DAUST Library Lending** lets the librarian lend books and laptops to students and staff, record their return, and collect late fees in cash or by mobile money. Members search the catalogue and see what they have borrowed. The app enforces the library's rules: an item is never lent twice, each kind of member has a loan limit, and a member with an overdue item or unpaid fees cannot borrow.

The rules of the library, which the code must enforce:

| # | Rule |
|---|---|
| R1 | An item is never lent to two members at the same time |
| R2 | A student borrows at most 3 items at once, a staff member at most 10 |
| R3 | A member with an overdue item or unpaid fees cannot borrow |
| R4 | A book is lent for 14 days (late fee 100 FCFA per day), a laptop for 3 days (late fee 2 000 FCFA per day) |
| R5 | A loan is returned once, and its late fee is charged once |
| R6 | A payment is more than 0 and never more than what the member owes. Cash must cover the amount; mobile money needs a transaction reference |
| R7 | Two items never have the same code |

---

## 1. Use Cases (model for `docs/use-cases.md`)

### 1.1 The use-case diagrams

The library is split into **three areas, one per member**. Each member draws the use-case diagram of their area. Together, the three diagrams cover every use case of the app. Each member's sequence diagram (section 4) shows one use case from their own diagram.

| Member | Use-case diagram | Use cases | Sequence diagram |
|---|---|---|---|
| Student 1 | Lending | Add item to catalogue, Lend item | 4.1 Lend item |
| Student 2 | Returns and Fees | Record return, Pay late fee | 4.2 Record return |
| Student 3 | Member Services | Search catalogue, View my loans | 4.3 Search catalogue |

**Student 1 — Lending**

![Use-case diagram: Lending](assets/final-project-uc-lending.svg)

**Student 2 — Returns and Fees**

![Use-case diagram: Returns and Fees](assets/final-project-uc-returns.svg)

**Student 3 — Member Services**

![Use-case diagram: Member Services](assets/final-project-uc-members.svg)

**How to read them:** the rectangle is the **system** (here, one area of it); everything inside it is something the software does. The stick figure outside is the **actor**: the role of the person who uses it. Each line means "this actor takes part in this use case". Each oval is a **goal** the actor reaches with the software, named with a verb.

**Choices worth explaining at the presentation:**

- **Why these three areas.** Each one is a separate part of the library's work: putting items into circulation, getting them back, and what members do on their own. No use case appears in two diagrams.
- **Students and staff are not two actors.** They have the same goals (search, see their loans). They differ only in their loan limit (R2), which is a **rule**, enforced in the classes (`Student` and `Staff` override `getMaxLoans()`). One actor, `Member`, is enough.
- **The librarian lends and records returns, not the member.** It happens at the desk, so the member is not an actor of *Lend item*, even though the loan is theirs.
- **Not in the diagrams:** "Log in", "Open the menu", "Click Lend". These are screens or steps, not goals.

### 1.2 Drawing it with Mermaid

Mermaid 12 has a use-case diagram, `usecase-beta`, with real stick figures. It is still **beta**: it renders on [mermaid.live](https://mermaid.live), but GitHub and the VS Code preview may run an older Mermaid and show a syntax error. So: write the source in mermaid.live, **export it as SVG or PNG** into `docs/`, show the image in `docs/use-cases.md`, and keep the source under it so it can be edited.

Student 1's diagram, in `usecase-beta`:

```text
usecase-beta
direction LR
actor Librarian
systemBoundary "Library Lending: Lending"
  Add("Add item to catalogue")
  Lend("Lend item")
end
Librarian --- Add
Librarian --- Lend
```

The other two diagrams follow the same pattern: one `actor`, one `systemBoundary` with the use cases of the area, and one `---` line per use case.

| UML | `usecase-beta` |
|---|---|
| Actor (stick figure) | `actor Librarian` |
| System boundary | `systemBoundary "Name"` … `end` |
| Use case (oval) | `Lend("Lend item")` inside the boundary |
| Association (solid line) | `Librarian --- Lend` |

In an exam you draw by hand, with the UML symbols.

### 1.3 Use-case descriptions

One description for each use case that has a sequence diagram (section 4), written by the member who owns it.

**Lend item**

| | |
|---|---|
| **Primary actor** | Librarian |
| **Preconditions** | The member and the item are in the system |
| **Main success scenario** | 1. The librarian enters the member's card number and the item code. 2. The system finds the member and the item. 3. The system checks that the member can borrow (R2, R3). 4. The system checks that the item is available (R1). 5. The system records the loan with its due date (R4) and shows the due date |
| **Extensions** | **2a.** Unknown card or item code: the system says so. The use case ends. **3a.** The member cannot borrow: the system shows the reason. The use case ends. **4a.** The item is already on loan: the system says so. The use case ends |
| **Postconditions** | The item is on loan to the member, with a due date |

**Record return**

| | |
|---|---|
| **Primary actor** | Librarian |
| **Preconditions** | The item is on loan |
| **Main success scenario** | 1. The librarian enters the item code. 2. The system finds the item and its active loan. 3. The system closes the loan and makes the item available again. 4. The system shows that the item is returned |
| **Extensions** | **2a.** The item is not on loan: the system says so. The use case ends. **3a.** The item is late: the system computes the late fee (R4), adds it to the member's unpaid fees, and shows it. The member may pay it now, or later (*Pay late fee*) |
| **Postconditions** | The loan is closed (R5) and the item can be lent again |

**Search catalogue**

| | |
|---|---|
| **Primary actor** | Member |
| **Preconditions** | None |
| **Main success scenario** | 1. The member types a word. 2. The system shows every item whose description contains the word, with its availability |
| **Extensions** | **2a.** No item matches: the system shows an empty list with a message |
| **Postconditions** | Nothing changes in the system |

---

## 2. Architecture (model for `docs/architecture.md`)

### 2.1 The layers

```mermaid
flowchart TB
    subgraph UI["ui/"]
        LS[LendScreen]
        RS[ReturnScreen]
        SS[SearchScreen]
    end
    subgraph SV["services/"]
        LIB["LibraryService<br/>one method per use case"]
    end
    subgraph DOM["domain/"]
        D["LibraryItem, Book, Laptop<br/>Member, Student, Staff<br/>Loan<br/>Payment, CashPayment, MobileMoneyPayment"]
    end
    subgraph ST["storage/"]
        REPO["Repository interface<br/>InMemoryRepository"]
    end
    UI -->|calls| SV
    SV -->|uses| DOM
    SV -->|uses| ST
```

The app is a web app built with Vite (section 6.5 shows a screen in plain TypeScript and in React). The arrows show **who knows whom**: each layer only uses the layers below it. Nothing points back up: the domain does not know that screens exist. (The screens may *read* domain objects that a service returns, such as `loan.getDueDate()`, but they never change them.)

| Layer | Folder | Its job | It must not |
|---|---|---|---|
| **UI** | `src/ui/` | Show data; read what the user types; call **one** service method per action; show the result or the reason of a refusal | Check a library rule, or change a field of a domain object |
| **Services** | `src/services/` | One method per use case: find the objects, ask them to act, in the order of the use-case description, and return the result | Contain a rule that belongs to one object (that rule goes in the object) |
| **Domain** | `src/domain/` | The library's objects and **all its rules** (R1–R6) | Import anything from `ui/`, `storage/` or React |
| **Storage** | `src/storage/` | Keep objects and find them by id, behind the `Repository<T>` interface | Contain a library rule |

`src/app.ts` is the only file that **creates** the repositories and the service and connects them. Every screen imports the same `library` service from it.

### 2.2 The path of one click

The librarian lends laptop `P1` to student `S1`:

1. **UI.** In the lend screen, the click handler calls `library.lendItem("S1", "P1", new Date())`. The screen checks **nothing** itself.
2. **Service.** `LibraryService.lendItem` finds the member and the item in their repositories, then **asks** them: `member.canBorrow(today)` (R2, R3) and `item.markBorrowed()` (R1).
3. **Domain.** Each object applies its own rule. The `Student` answers with its own limit of 3 (`getMaxLoans()`); the `Laptop` answers with its own loan length of 3 days (`getLoanDays()`).
4. **Back.** The service creates the `Loan` and returns `{ ok: true, loan }`, or `{ ok: false, reason }` as soon as a rule refuses.
5. **UI.** The screen shows "Lent. Due on …" or the reason.

**Why the layers are worth it:** the rules are written once, in the domain. Moving from plain TypeScript screens to React would reuse `domain/` and `services/` unchanged: only `ui/` would be rewritten. Saving data in `localStorage` would mean a second class that implements `Repository<T>`, and a change in `app.ts` only.

---

## 3. Class Diagram (model for `docs/class-diagram.md`)

```mermaid
classDiagram
    direction TB
    class LibraryService {
        <<service>>
        -items: Repository~LibraryItem~
        -members: Repository~Member~
        -loans: Repository~Loan~
        +addItem(item: LibraryItem) boolean
        +searchCatalogue(text: string) LibraryItem[]
        +getActiveLoansOf(memberId: string) Loan[]
        +lendItem(memberId: string, itemId: string, today: Date) LendResult
        +recordReturn(itemId: string, today: Date) ReturnResult
        +payFees(memberId: string, amount: number, payment: Payment) PayResult
    }
    class Repository~T~ {
        <<interface>>
        +save(entity: T) void
        +findById(id: string) T | undefined
        +findAll() T[]
    }
    class InMemoryRepository~T~ {
        -entities: Map~string, T~
        +save(entity: T) void
        +findById(id: string) T | undefined
        +findAll() T[]
    }
    class LibraryItem {
        <<abstract>>
        -id: string
        -title: string
        -available: boolean
        +getId() string
        +getTitle() string
        +isAvailable() boolean
        +markBorrowed() boolean
        +markReturned() void
        +getLoanDays()* number
        +getDailyLateFee()* number
        +describe()* string
    }
    class Book {
        -author: string
        +getLoanDays() number
        +getDailyLateFee() number
        +describe() string
    }
    class Laptop {
        -serialNumber: string
        +getLoanDays() number
        +getDailyLateFee() number
        +describe() string
    }
    class Member {
        <<abstract>>
        -id: string
        -name: string
        -loans: Loan[]
        -unpaidFees: number
        +getId() string
        +getName() string
        +getUnpaidFees() number
        +getActiveLoans() Loan[]
        +canBorrow(today: Date) boolean
        +addLoan(loan: Loan) void
        +chargeFee(amount: number) void
        +payFees(amount: number, payment: Payment) string | undefined
        +getMaxLoans()* number
    }
    class Student {
        +getMaxLoans() number
    }
    class Staff {
        +getMaxLoans() number
    }
    class Loan {
        -id: string
        -member: Member
        -item: LibraryItem
        -dueDate: Date
        -returnDate: Date | undefined
        +getId() string
        +getItem() LibraryItem
        +getDueDate() Date
        +isActive() boolean
        +isOverdue(today: Date) boolean
        +close(returnDate: Date) number | undefined
    }
    class Payment {
        <<interface>>
        +pay(amount: number) string | undefined
    }
    class CashPayment {
        -amountGiven: number
        +pay(amount: number) string | undefined
    }
    class MobileMoneyPayment {
        -provider: string
        -reference: string
        +pay(amount: number) string | undefined
    }
    LibraryItem <|-- Book
    LibraryItem <|-- Laptop
    Member <|-- Student
    Member <|-- Staff
    Payment <|.. CashPayment
    Payment <|.. MobileMoneyPayment
    Repository <|.. InMemoryRepository
    Member "1" o-- "0..*" Loan : loans
    Loan "0..*" --> "1" LibraryItem : item
    LibraryService "1" --> "3" Repository : items, members, loans
    LibraryService ..> Loan : creates
    Member ..> Payment : uses
```

In UML, the names of the abstract classes and of their abstract operations are in *italics*. The `<<abstract>>` label and the `*` are only Mermaid's way to write it.

**Each relationship, and why:**

| Relationship | UML | Why this one |
|---|---|---|
| `Book`, `Laptop` → `LibraryItem` | Generalization | A book **is a** library item. Both are lent, returned and searched in the same way; they differ only in loan length, late fee and description (the three abstract operations) |
| `Student`, `Staff` → `Member` | Generalization | A student **is a** member. Only the loan limit differs. A member never changes from student to staff in this app, so the hierarchy is stable |
| `CashPayment`, `MobileMoneyPayment` → `Payment` | Realization | The two classes share **no** code and no fields, only the ability to pay. That is an interface, not an abstract class |
| `InMemoryRepository` → `Repository` | Realization | The service depends on the interface. Another storage (`localStorage`) would be a second class, with no change in the service |
| `Member` ◇— `Loan`, `1` to `0..*` | Aggregation | A member holds their loans, but a loan also lives in the loans repository and is still kept after it is closed: the member does not own its life, so it is not a composition. The line has no arrowhead because both sides know each other (`Member.loans` and `Loan.member`) |
| `Loan` → `LibraryItem`, `0..*` to `1` | Association | A loan is for exactly one item; an item has had many loans over time. Only the loan knows the item |
| `LibraryService` → `Repository`, `1` to `3` | Association | The service holds three repositories: one for items, one for members, one for loans |
| `LibraryService` ⇢ `Loan` | Dependency | The service creates loans (`new Loan(...)`) but keeps no field of type `Loan` |
| `Member` ⇢ `Payment` | Dependency | A member receives a payment method as a parameter of `payFees` and does not keep it |

`LendResult`, `ReturnResult` and `PayResult` are union types (`{ ok: true, … } | { ok: false, reason }`), not classes, so they are not boxes in the diagram. The `Identifiable` interface (anything with `getId()`) constrains `T` in `Repository<T>`; it is left out to keep the diagram readable.

---

## 4. Sequence Diagrams (model for `docs/sequence-diagrams.md`)

### 4.1 Lend item — *owner: student 1 (Lending)*

**Use case:** Lend item (section 1.3). **Code:** `LibraryService.lendItem` in `src/services/LibraryService.ts`, called by the click handler of the lend screen (`src/ui/lendScreen.ts`, or `LendScreen.tsx` in React).

```mermaid
sequenceDiagram
    actor Lib as Librarian
    participant UI as screen: LendScreen
    participant S as library: LibraryService
    participant M as member: Student
    participant I as item: Laptop
    Lib->>UI: enters card S1 and item P1, clicks "Lend"
    UI->>S: lendItem("S1", "P1", today)
    Note over S: finds member S1 and item P1 in the repositories
    S->>M: canBorrow(today)
    M-->>S: allowed
    break member cannot borrow
        S-->>UI: refused, reason
        UI-->>Lib: shows the reason
    end
    S->>I: markBorrowed()
    I-->>S: marked
    break item already on loan
        S-->>UI: refused, "This item is already on loan"
        UI-->>Lib: shows the reason
    end
    create participant L as loan: Loan
    S->>L: new Loan("L1", member, item, today)
    L->>I: getLoanDays()
    I-->>L: 3
    S->>M: addLoan(loan)
    S-->>UI: ok, loan
    UI->>L: getDueDate()
    L-->>UI: dueDate
    UI-->>Lib: "Lent. Due on Thu Dec 10 2026"
```

**How to explain it:** "The librarian enters a card and an item. The screen does not check anything: it calls `lendItem` on the service. The service asks the member if they can borrow; the member applies its own limit. If not, the `break` shows the early `return` in the code: the reason goes back to the screen and the scenario stops. Then the service asks the item to mark itself borrowed; an item already on loan refuses, which is rule R1. Only then is the loan created, and the loan asks the laptop how many days it can be lent: 3 days, because it is a laptop." The two cases "unknown card" and "unknown item" are also early returns in the code; they are left out of the diagram to keep it readable, and are listed in the use-case description.

### 4.2 Record return — *owner: student 2 (Returns and Fees)*

**Use case:** Record return (section 1.3). **Code:** `LibraryService.recordReturn` and `Loan.close`.

```mermaid
sequenceDiagram
    actor Lib as Librarian
    participant UI as screen: ReturnScreen
    participant S as library: LibraryService
    participant L as loan: Loan
    participant I as item: Book
    participant M as member: Student
    Lib->>UI: enters item B1, clicks "Return"
    UI->>S: recordReturn("B1", today)
    Note over S: finds item B1, then its active loan
    break no active loan for this item
        S-->>UI: refused, "This item is not on loan"
        UI-->>Lib: shows the reason
    end
    S->>L: close(today)
    L->>I: markReturned()
    opt returned after the due date
        L->>I: getDailyLateFee()
        I-->>L: 100
        L->>M: chargeFee(400)
    end
    L-->>S: lateFee
    S-->>UI: ok, lateFee
    UI-->>Lib: "Returned. Late fee: 400 FCFA"
```

**How to explain it:** "The service finds the loan, then **tells** the loan to close: it does not compute the fee itself. The loan makes the item available again. The `opt` fragment is the `if (daysLate > 0)` in `Loan.close`: only a late return asks the item for its daily fee and charges the member. `getDailyLateFee()` is polymorphic: this book answers 100 FCFA, a laptop would answer 2 000, and `Loan` never checks which kind of item it holds." After this, the screen offers a "Pay now" button, which starts the *Pay late fee* use case and calls `library.payFees(...)`.

### 4.3 Search catalogue — *owner: student 3 (Member Services)*

**Use case:** Search catalogue (section 1.3). **Code:** `LibraryService.searchCatalogue`.

```mermaid
sequenceDiagram
    actor Mem as Member
    participant UI as screen: SearchScreen
    participant S as library: LibraryService
    participant R as items: InMemoryRepository
    participant I as item: LibraryItem
    Mem->>UI: types "dell", clicks "Search"
    UI->>S: searchCatalogue("dell")
    S->>R: findAll()
    R-->>S: all items
    loop for each item
        S->>I: describe()
        I-->>S: text
        opt text contains "dell"
            Note over S: adds the item to the results
        end
    end
    S-->>UI: results
    UI-->>Mem: shows the matching items
```

**How to explain it:** "The `loop` is the `for … of` in `searchCatalogue`. The participant `item: LibraryItem` is a different object at each turn of the loop: sometimes a `Book`, sometimes a `Laptop`. Each one describes itself in its own way. That is the polymorphic call of our project: one line of code, no `if` on the type." This diagram also shows the storage layer: the service gets the items from the repository, through the `Repository<T>` interface.

**Fragments used across the three diagrams:** `break` (4.1, 4.2), `opt` (4.2, 4.3), `loop` (4.3). Each one matches an early `return`, an `if` or a `for` in the code.

---

## 5. OOP Principles (model for `docs/oop-principles.md`)

| # | Principle | Where | Why here |
|---|---|---|---|
| P1 | Encapsulation | All fields are `private`. Rules: R1 `domain/LibraryItem.ts:25` (`markBorrowed`), R2 + R3 `domain/Member.ts:34` (`canBorrow`), R5 `domain/Loan.ts:43` (`close`), R6 `domain/Member.ts:49` (`payFees`) | Each rule is in the class that owns the data. Nobody can set `available` or `unpaidFees` from outside, so no screen can break R1 or R6 |
| P1 | A rule in the service | R7 `services/LibraryService.ts:23` (`addItem`) | No single item knows the other items, so "codes are unique" belongs to the service that sees the whole catalogue |
| P2 | Inheritance | `domain/Book.ts:3`, `domain/Laptop.ts:3` extend `LibraryItem`; `domain/Student.ts:3`, `domain/Staff.ts:3` extend `Member` | Real "is-a" relationships. The parent holds the shared fields and rules; each child overrides only what differs |
| P3 | Polymorphism | `services/LibraryService.ts:36`: `item.describe()` on a mixed list of books and laptops. Also `item.getLoanDays()` (`domain/Loan.ts:18`), `item.getDailyLateFee()` (`domain/Loan.ts:52`), `getMaxLoans()` (`domain/Member.ts:37`), `payment.pay()` (`domain/Member.ts:53`) | No `if` on the type and no `instanceof` anywhere. A new kind of item (a projector) is **one new class**: no existing line changes |
| P4 | Abstract class | `domain/LibraryItem.ts:1`, `domain/Member.ts:4` | A "library item" that is neither a book nor a laptop cannot exist, so the class cannot be created with `new`. It shares code (`markBorrowed`) and forces each child to answer `getLoanDays`, `getDailyLateFee`, `describe` |
| P4 | Interface with 2 implementations | `domain/Payment.ts:1`, implemented by `CashPayment` and `MobileMoneyPayment` | Cash and mobile money share no code, only the ability to pay. The member calls `pay()` without knowing which one it has |
| P5 | Relationships | `Member.loans` (`domain/Member.ts:7`), `Loan.item` and `Loan.member` (`domain/Loan.ts:8–9`), the three repositories in `LibraryService` (`services/LibraryService.ts:12–14`) | A loan **has** an item; it is not a kind of item. This is has-a, not is-a |
| P6 | Generics | `Repository<T>` (`storage/Repository.ts:5`) and `InMemoryRepository<T>` (`storage/InMemoryRepository.ts:3`), used with `LibraryItem`, `Member` and `Loan` (`app.ts:12–19`) | One repository class for three kinds of object, and the compiler still knows that `findById` on the items returns a `LibraryItem` |
| P7 | Collections | `Map<string, T>` in `storage/InMemoryRepository.ts:7` | Objects are always looked up by id: a `Map` finds them directly, and an id can never appear twice |

---

## 6. The Code

One class per file. The fields and constructors are written in full, as in the course.

### 6.1 `domain/` — the classes and the rules

`src/domain/LibraryItem.ts`

```typescript
export abstract class LibraryItem {
  private id: string;
  private title: string;
  private available: boolean;

  constructor(id: string, title: string) {
    this.id = id;
    this.title = title;
    this.available = true;
  }

  getId(): string {
    return this.id;
  }

  getTitle(): string {
    return this.title;
  }

  isAvailable(): boolean {
    return this.available;
  }

  // Rule: an item is never lent twice at the same time.
  markBorrowed(): boolean {
    if (!this.available) {
      return false;
    }
    this.available = false;
    return true;
  }

  markReturned(): void {
    this.available = true;
  }

  // Each kind of item answers these for itself.
  abstract getLoanDays(): number;
  abstract getDailyLateFee(): number;
  abstract describe(): string;
}
```

`src/domain/Book.ts`

```typescript
import { LibraryItem } from "./LibraryItem";

export class Book extends LibraryItem {
  private author: string;

  constructor(id: string, title: string, author: string) {
    super(id, title);
    this.author = author;
  }

  getLoanDays(): number {
    return 14;
  }

  getDailyLateFee(): number {
    return 100; // FCFA per day
  }

  describe(): string {
    return `${this.getTitle()} by ${this.author}`;
  }
}
```

`src/domain/Laptop.ts`

```typescript
import { LibraryItem } from "./LibraryItem";

export class Laptop extends LibraryItem {
  private serialNumber: string;

  constructor(id: string, title: string, serialNumber: string) {
    super(id, title);
    this.serialNumber = serialNumber;
  }

  getLoanDays(): number {
    return 3;
  }

  getDailyLateFee(): number {
    return 2000; // FCFA per day
  }

  describe(): string {
    return `${this.getTitle()} (laptop ${this.serialNumber})`;
  }
}
```

`src/domain/Member.ts`

```typescript
import { Loan } from "./Loan";
import type { Payment } from "./Payment";

export abstract class Member {
  private id: string;
  private name: string;
  private loans: Loan[];
  private unpaidFees: number;

  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
    this.loans = [];
    this.unpaidFees = 0;
  }

  getId(): string {
    return this.id;
  }

  getName(): string {
    return this.name;
  }

  getUnpaidFees(): number {
    return this.unpaidFees;
  }

  getActiveLoans(): Loan[] {
    return this.loans.filter((loan) => loan.isActive());
  }

  // Rule: below the limit, nothing overdue, no unpaid fees.
  canBorrow(today: Date): boolean {
    const active = this.getActiveLoans();
    const hasOverdue = active.some((loan) => loan.isOverdue(today));
    return active.length < this.getMaxLoans() && !hasOverdue && this.unpaidFees === 0;
  }

  addLoan(loan: Loan): void {
    this.loans.push(loan);
  }

  chargeFee(amount: number): void {
    this.unpaidFees += amount;
  }

  // Rule: a payment is positive and never more than what is owed.
  payFees(amount: number, payment: Payment): string | undefined {
    if (amount <= 0 || amount > this.unpaidFees) {
      return undefined;
    }
    const receipt = payment.pay(amount); // cash or mobile money: each pays its own way
    if (receipt === undefined) {
      return undefined;
    }
    this.unpaidFees -= amount;
    return receipt;
  }

  abstract getMaxLoans(): number;
}
```

`src/domain/Student.ts` and `src/domain/Staff.ts`

```typescript
import { Member } from "./Member";

export class Student extends Member {
  getMaxLoans(): number {
    return 3;
  }
}
```

```typescript
import { Member } from "./Member";

export class Staff extends Member {
  getMaxLoans(): number {
    return 10;
  }
}
```

`src/domain/Loan.ts`

```typescript
import { LibraryItem } from "./LibraryItem";
import { Member } from "./Member";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export class Loan {
  private id: string;
  private member: Member;
  private item: LibraryItem;
  private dueDate: Date;
  private returnDate: Date | undefined;

  constructor(id: string, member: Member, item: LibraryItem, borrowDate: Date) {
    this.id = id;
    this.member = member;
    this.item = item;
    // The item decides how long it can be borrowed (polymorphism).
    this.dueDate = new Date(borrowDate.getTime() + item.getLoanDays() * DAY_IN_MS);
    this.returnDate = undefined;
  }

  getId(): string {
    return this.id;
  }

  getItem(): LibraryItem {
    return this.item;
  }

  getDueDate(): Date {
    return this.dueDate;
  }

  isActive(): boolean {
    return this.returnDate === undefined;
  }

  isOverdue(today: Date): boolean {
    return this.isActive() && today > this.dueDate;
  }

  // Rule: a loan is closed once. Returns the late fee, or undefined if already closed.
  close(returnDate: Date): number | undefined {
    if (!this.isActive()) {
      return undefined;
    }
    this.returnDate = returnDate;
    this.item.markReturned();
    let lateFee = 0;
    const daysLate = Math.ceil((returnDate.getTime() - this.dueDate.getTime()) / DAY_IN_MS);
    if (daysLate > 0) {
      lateFee = daysLate * this.item.getDailyLateFee();
      this.member.chargeFee(lateFee);
    }
    return lateFee;
  }
}
```

`src/domain/Payment.ts`, `src/domain/CashPayment.ts` and `src/domain/MobileMoneyPayment.ts`

```typescript
export interface Payment {
  // Returns the receipt text, or undefined if the payment is refused.
  pay(amount: number): string | undefined;
}
```

```typescript
import type { Payment } from "./Payment";

export class CashPayment implements Payment {
  private amountGiven: number;

  constructor(amountGiven: number) {
    this.amountGiven = amountGiven;
  }

  pay(amount: number): string | undefined {
    if (this.amountGiven < amount) {
      return undefined;
    }
    return `Cash: ${amount} FCFA, change ${this.amountGiven - amount} FCFA`;
  }
}
```

```typescript
import type { Payment } from "./Payment";

export class MobileMoneyPayment implements Payment {
  private provider: string; // "Wave" or "Orange Money"
  private reference: string;

  constructor(provider: string, reference: string) {
    this.provider = provider;
    this.reference = reference;
  }

  pay(amount: number): string | undefined {
    if (this.reference.trim() === "") {
      return undefined;
    }
    return `${this.provider}: ${amount} FCFA, transaction ${this.reference}`;
  }
}
```

### 6.2 `storage/` — keeping the objects

`src/storage/Repository.ts`

```typescript
export interface Identifiable {
  getId(): string;
}

export interface Repository<T extends Identifiable> {
  save(entity: T): void;
  findById(id: string): T | undefined;
  findAll(): T[];
}
```

`src/storage/InMemoryRepository.ts`

```typescript
import type { Identifiable, Repository } from "./Repository";

export class InMemoryRepository<T extends Identifiable> implements Repository<T> {
  private entities: Map<string, T>;

  constructor() {
    this.entities = new Map();
  }

  save(entity: T): void {
    this.entities.set(entity.getId(), entity);
  }

  findById(id: string): T | undefined {
    return this.entities.get(id);
  }

  findAll(): T[] {
    return [...this.entities.values()];
  }
}
```

`import type` imports an interface, which exists only for the compiler. Vite projects require it (`verbatimModuleSyntax`).

### 6.3 `services/` — one method per use case

`src/services/LibraryService.ts`

```typescript
import type { Repository } from "../storage/Repository";
import { LibraryItem } from "../domain/LibraryItem";
import { Member } from "../domain/Member";
import { Loan } from "../domain/Loan";
import type { Payment } from "../domain/Payment";

export type LendResult = { ok: true; loan: Loan } | { ok: false; reason: string };
export type ReturnResult = { ok: true; lateFee: number } | { ok: false; reason: string };
export type PayResult = { ok: true; receipt: string } | { ok: false; reason: string };

export class LibraryService {
  private items: Repository<LibraryItem>;
  private members: Repository<Member>;
  private loans: Repository<Loan>;

  constructor(items: Repository<LibraryItem>, members: Repository<Member>, loans: Repository<Loan>) {
    this.items = items;
    this.members = members;
    this.loans = loans;
  }

  // Use case: Add item to catalogue
  addItem(item: LibraryItem): boolean {
    if (this.items.findById(item.getId()) !== undefined) {
      return false; // rule: item codes are unique
    }
    this.items.save(item);
    return true;
  }

  // Use case: Search catalogue
  searchCatalogue(text: string): LibraryItem[] {
    const query = text.toLowerCase();
    const results: LibraryItem[] = [];
    for (const item of this.items.findAll()) {
      if (item.describe().toLowerCase().includes(query)) {
        results.push(item);
      }
    }
    return results;
  }

  // Use case: View my loans
  getActiveLoansOf(memberId: string): Loan[] {
    const member = this.members.findById(memberId);
    return member === undefined ? [] : member.getActiveLoans();
  }

  // Use case: Lend item
  lendItem(memberId: string, itemId: string, today: Date): LendResult {
    const member = this.members.findById(memberId);
    if (member === undefined) {
      return { ok: false, reason: "Unknown member card" };
    }
    const item = this.items.findById(itemId);
    if (item === undefined) {
      return { ok: false, reason: "Unknown item code" };
    }
    if (!member.canBorrow(today)) {
      return { ok: false, reason: "Limit reached, an item is overdue, or fees are unpaid" };
    }
    if (!item.markBorrowed()) {
      return { ok: false, reason: "This item is already on loan" };
    }
    const loan = new Loan(`L${this.loans.findAll().length + 1}`, member, item, today);
    member.addLoan(loan);
    this.loans.save(loan);
    return { ok: true, loan: loan };
  }

  // Use case: Record return
  recordReturn(itemId: string, today: Date): ReturnResult {
    const item = this.items.findById(itemId);
    if (item === undefined) {
      return { ok: false, reason: "Unknown item code" };
    }
    const loan = this.loans.findAll().find((l) => l.isActive() && l.getItem() === item);
    if (loan === undefined) {
      return { ok: false, reason: "This item is not on loan" };
    }
    const lateFee = loan.close(today);
    if (lateFee === undefined) {
      return { ok: false, reason: "This loan was already returned" };
    }
    this.loans.save(loan);
    return { ok: true, lateFee: lateFee };
  }

  // Use case: Pay late fee
  payFees(memberId: string, amount: number, payment: Payment): PayResult {
    const member = this.members.findById(memberId);
    if (member === undefined) {
      return { ok: false, reason: "Unknown member card" };
    }
    const receipt = member.payFees(amount, payment);
    if (receipt === undefined) {
      return { ok: false, reason: "Payment refused" };
    }
    return { ok: true, receipt: receipt };
  }
}
```

Compare `lendItem` with the sequence diagram of section 4.1: each `if … return` is a `break`, each method call is an arrow, in the same order.

### 6.4 `app.ts` — connecting the layers

`src/app.ts`

```typescript
import { LibraryItem } from "./domain/LibraryItem";
import { Member } from "./domain/Member";
import { Loan } from "./domain/Loan";
import { Book } from "./domain/Book";
import { Laptop } from "./domain/Laptop";
import { Student } from "./domain/Student";
import { Staff } from "./domain/Staff";
import { InMemoryRepository } from "./storage/InMemoryRepository";
import { LibraryService } from "./services/LibraryService";

// The only file that chooses the implementations and connects the layers.
const members = new InMemoryRepository<Member>();
members.save(new Student("S1", "Awa Ndiaye"));
members.save(new Staff("T1", "Moussa Sow"));

export const library = new LibraryService(
  new InMemoryRepository<LibraryItem>(),
  members,
  new InMemoryRepository<Loan>(),
);

// Sample data, so the app can be used as soon as it starts.
library.addItem(new Book("B1", "Clean Code", "Robert C. Martin"));
library.addItem(new Book("B2", "Une si longue lettre", "Mariama Bâ"));
library.addItem(new Laptop("P1", "Dell Latitude", "SN-4471"));
```

### 6.5 `ui/` — one screen

The same screen twice: first with **Vite and plain TypeScript** (no framework), then with **React**. Use the one your group knows. The other screens follow the same pattern.

**Plain TypeScript.** The HTML, in the `<body>` of `index.html`, above the `<script>` tag Vite already put there:

```html
<input id="member-id" placeholder="Member card" />
<input id="item-id" placeholder="Item code" />
<button id="lend">Lend</button>
<p id="message"></p>
```

`src/ui/lendScreen.ts`:

```typescript
import { library } from "../app";

const memberInput = document.querySelector<HTMLInputElement>("#member-id")!;
const itemInput = document.querySelector<HTMLInputElement>("#item-id")!;
const lendButton = document.querySelector<HTMLButtonElement>("#lend")!;
const message = document.querySelector<HTMLParagraphElement>("#message")!;

lendButton.addEventListener("click", () => {
  const result = library.lendItem(memberInput.value, itemInput.value, new Date());
  if (result.ok) {
    message.textContent = `Lent. Due on ${result.loan.getDueDate().toDateString()}`;
  } else {
    message.textContent = result.reason;
  }
});
```

`src/main.ts`, the file Vite loads first, imports each screen:

```typescript
import "./ui/lendScreen";
```

**React.** `src/ui/LendScreen.tsx`:

```tsx
import { useState } from "react";
import { library } from "../app";

export function LendScreen() {
  const [memberId, setMemberId] = useState("");
  const [itemId, setItemId] = useState("");
  const [message, setMessage] = useState("");

  function handleLend() {
    const result = library.lendItem(memberId, itemId, new Date());
    if (result.ok) {
      setMessage(`Lent. Due on ${result.loan.getDueDate().toDateString()}`);
    } else {
      setMessage(result.reason);
    }
  }

  return (
    <div>
      <input placeholder="Member card" value={memberId} onChange={(e) => setMemberId(e.target.value)} />
      <input placeholder="Item code" value={itemId} onChange={(e) => setItemId(e.target.value)} />
      <button onClick={handleLend}>Lend</button>
      <p>{message}</p>
    </div>
  );
}
```

In both versions, the screen holds only **what the user typed** and **the message to show**. It does not know the loan limit, the loan length or the late fees. Remove this file and every rule still holds.

### 6.6 The scenario, without the UI

A short script, `src/demo.ts`, that runs a full scenario on the domain and the service only. It is the fastest way to check your rules before you build the screens. Run it with `npx tsx src/demo.ts` (`tsx` runs a TypeScript file directly).

```typescript
import { Book } from "./domain/Book";
import { Laptop } from "./domain/Laptop";
import { Student } from "./domain/Student";
import { LibraryItem } from "./domain/LibraryItem";
import { Member } from "./domain/Member";
import { Loan } from "./domain/Loan";
import { CashPayment } from "./domain/CashPayment";
import { MobileMoneyPayment } from "./domain/MobileMoneyPayment";
import { InMemoryRepository } from "./storage/InMemoryRepository";
import { LibraryService } from "./services/LibraryService";

const members = new InMemoryRepository<Member>();
members.save(new Student("S1", "Awa Ndiaye"));
const library = new LibraryService(new InMemoryRepository<LibraryItem>(), members, new InMemoryRepository<Loan>());
library.addItem(new Book("B1", "Clean Code", "Robert C. Martin"));
library.addItem(new Laptop("P1", "Dell Latitude", "SN-4471"));

console.log(library.searchCatalogue("dell").map((item) => item.describe()));

const lent = library.lendItem("S1", "P1", new Date("2026-12-07"));
console.log(lent.ok ? `Lent, due ${lent.loan.getDueDate().toDateString()}` : lent.reason);

const twice = library.lendItem("S1", "P1", new Date("2026-12-07"));
console.log(twice.ok ? "Lent" : twice.reason);

const back = library.recordReturn("P1", new Date("2026-12-12"));
console.log(back.ok ? `Returned, late fee ${back.lateFee} FCFA` : back.reason);

const blocked = library.lendItem("S1", "B1", new Date("2026-12-12"));
console.log(blocked.ok ? "Lent" : blocked.reason);

const refused = library.payFees("S1", 4000, new CashPayment(2000));
console.log(refused.ok ? refused.receipt : refused.reason);
const paid = library.payFees("S1", 4000, new MobileMoneyPayment("Wave", "TX-88123"));
console.log(paid.ok ? paid.receipt : paid.reason);
const after = library.lendItem("S1", "B1", new Date("2026-12-12"));
console.log(after.ok ? `Lent, due ${after.loan.getDueDate().toDateString()}` : after.reason);
```

Output:

```text
[ 'Dell Latitude (laptop SN-4471)' ]
Lent, due Thu Dec 10 2026
This item is already on loan
Returned, late fee 4000 FCFA
Limit reached, an item is overdue, or fees are unpaid
Payment refused
Wave: 4000 FCFA, transaction TX-88123
Lent, due Sat Dec 26 2026
```

---

## 7. What the Same App Looks Like When It Is Badly Designed

Avoid these mistakes.

**A rule in the screen.** The domain accepts anything; only the button checks.

```typescript
// ❌ in the lend screen
if (member.getActiveLoans().length < 3) {
  item.available = false; // (would not even compile: the field is private)
  ...
}
```

The limit 3 is now written in the UI, staff members get the wrong limit, and a second screen would need the same check again. ✅ The screen calls `library.lendItem(...)`; `Member.canBorrow` owns the rule.

**A type check instead of polymorphism.**

```typescript
// ❌ in Loan.ts
const fee = this.item instanceof Laptop ? 2000 : 100;
```

A third kind of item means editing `Loan`, and every other place that has the same `if`. ✅ `this.item.getDailyLateFee()`, overridden in each kind of item.

**A diagram that does not match the code.** The class diagram shows `Library` with a `lend()` method, the code has `LibraryService.lendItem()`; a sequence diagram shows `item.setAvailable(false)`, a method that does not exist. ✅ Update the diagrams every time the code changes, and check every arrow against the code before you submit.

**A use case that is a screen.** "Login page", "Dashboard", "Click on Lend". ✅ Name goals: "Lend item", "Record return".
