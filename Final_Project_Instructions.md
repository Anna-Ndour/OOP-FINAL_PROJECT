# Object-Oriented Programming — DAUST Fall 2026

# Final Project — Build Real Object-Oriented Software

All semester you wrote classes, drew diagrams and connected the two. In the final project your group does the whole job on **real software** that people can use: you take the project your group proposed, model it in UML, build a working application, and present it to the class.

The code can stay **simple**. What I expect is that:

1. the software **works** (every feature you promise can be used from its screens),
2. the **OOP principles** of the course are applied, each one for a real reason,
3. the **UML diagrams** match the code, and
4. every member can **explain** the diagrams, the code and the architecture.

A complete worked example, a small library-lending app with all its diagrams, its architecture and its code, is in [`Final_Project_Example.md`](Final_Project_Example.md). Read it before you start, and use it as a model for your own project.

---

## 1. At a Glance

| | |
|---|---|
| **Software** | A web app that runs in the browser |
| **Language** | TypeScript |
| **Diagrams** | One use-case diagram and one sequence diagram **per member** (3, or 4 for the group of 4), and one class diagram for the whole group |
| **Documents** | `README.md` and a `docs/` folder (section 7) |

---

## 2. Your Project

Each group builds **the project it already proposed**. Before you start the diagrams, check that your project is big enough to show what we learned. It must have:

- **at least 2 actors** (for example a customer and a manager, or a teacher and a student),
- **at least 2 use cases per member** (6 for a group of 3, 8 for the group of 4),
- **at least 3 rules** the system must enforce (for example "a seat is never sold twice", "a member borrows at most 3 items"),
- **at least one thing that comes in several kinds**, where each kind behaves differently (kinds of products, of payments, of questions, of vehicles…). This is where your inheritance and polymorphism will come from.

If your project only stores and lists data (add, edit, delete, list) with no rules, it is a form over a database, not an object-oriented design: add rules and kinds to it, and tell me what you changed.

---

## 3. The Software

The software must be **functional**: someone who is not in your group can use it.

1. **A web app, in TypeScript.** The project is a **web app** that runs in the browser. The simplest setup is **Vite with plain TypeScript** (`npm create vite@latest`, template `vanilla-ts`): no framework to learn, your screens are HTML and your code is the same TypeScript as in class. If your group already knows React, you may use React + Vite.
2. **Every use case** of your use-case diagrams works from the user interface. A feature in the app that is in none of the diagrams must be added to one of them.
3. **Rules are refused with a message.** When the user tries something forbidden, the app shows a clear message ("This seat is already sold"). It never crashes and never shows a blank screen.
4. **Sample data at start.** When the app starts, it already contains a few objects (products, members, rooms…), so it can be used and shown at once.
5. **Saving data is a plus.** If you can, make the data survive a restart, for example with the browser's `localStorage`, always inside `storage/`, behind the repository interface (section 5).
6. **The UI can be plain.** A clean, simple interface is enough. Time spent on design does not replace object-oriented code.
7. **`npm run build` succeeds with 0 errors.** `npm run dev` does **not** check your types: it runs the app even when TypeScript shows errors. `npm run build` first runs the TypeScript compiler (`tsc`) on the whole project, and stops if it finds any type error. Only then does it build the app. Run it before every submission.
8. **Git.** One repository on GitHub, shared with me. Every member commits their own work.

---

## 4. The OOP Principles Your Code Must Show

Your code must contain every element below. Each one must be used **for a real reason that you can explain**: a class added only to "have inheritance" does not count.

| # | Principle | Minimum in your code | What you must be able to show |
|---|---|---|---|
| **P1** | **Encapsulation** | Fields are `private` (or `protected`). At least **3 rules** (invariants), each enforced inside the class that owns the data | The method that refuses a forbidden action, even when the UI does not check it |
| **P2** | **Inheritance** | At least one class hierarchy (`extends`) where the child **is a** kind of the parent, and overrides at least one method | Why it is "is-a" and not "has-a" |
| **P3** | **Polymorphism** | At least one call on a list of mixed objects, where each object answers in its own way, **with no `if` on the type and no `instanceof`** | The call, and the overriding methods |
| **P4** | **Abstraction** | At least one **abstract class**, and at least one **interface** with **two or more** classes that implement it | What each one hides from the code that uses it |
| **P5** | **Relationships between objects** | At least one association, aggregation or composition (an object that holds or uses another object) | The field in the code, and the line in the class diagram |
| **P6** | **Generics** | At least one generic class, interface or function, used with **two different types** | Both uses |
| **P7** | **Collections** | A `Map` or a `Set` where it fits better than an array | Why it fits better |

Write classes in the style of the course: one class per file, fields and constructor written out in full (no parameter properties), and methods that **do the work** ("tell, don't ask") instead of getters and setters for everything.

---

## 5. The Architecture

Your app must be split into **layers**. Each layer has one job, and only uses the layers below it: nothing below ever knows about the layers above.

```text
ui/         screens and components. Shows data, sends the user's actions to the services.
  ↓ calls
services/   one class per group of use cases. Runs each use case step by step.
  ↓ uses
domain/     your classes and their rules. Plain TypeScript: no React, no DOM, no storage.
storage/    saves and loads the objects, behind a repository interface.
```

Three rules:

1. **`domain/` does not import** anything from `ui/` or `storage/`, and no UI or database library. If you deleted the whole UI, the rules would still hold.
2. **A rule lives in one place:** the domain class that owns the data, or the service when the rule needs several objects (for example "two items never have the same code"). The UI may *also* disable a button, but the domain or the service refuses the action on its own.
3. **The UI never changes a domain object's fields.** It calls a service method and shows the result.

The worked example shows these layers in a real app, with an architecture diagram and the path of one click through every layer.

---

## 6. The UML Diagrams

UML is the standard. The tool only draws it. Draw the **class** and **sequence** diagrams in **Mermaid** inside Markdown files (they render on GitHub and in VS Code; see `UML_Mermaid_Cheat_Sheet.md`). For the **use-case** diagrams, use Mermaid's `usecase-beta` in [mermaid.live](https://mermaid.live) (stick figures and ovals; GitHub may not render it yet, so export it as an image into `docs/` and keep the source under it), or a UML tool (draw.io, StarUML). The worked example shows both the diagram and its `usecase-beta` source.

Every diagram must **match the code**: for any element of a diagram, you must be able to show the code that implements it.

### 6.1 Use-case diagrams — *what the system does, and for whom*

- Split your system into **one area per member** (for example: sales, stock, reports). **Each member draws the use-case diagram of their area**, with at least 2 use cases. Together, the diagrams cover every use case of the app, and no use case appears in two diagrams.
- Each diagram has the **system boundary** with its name (the system and the area), the **actors** outside it, the **use cases** inside it.
- Use cases are **goals** named with a verb ("Book a room"), not screens or buttons ("Login page", "Click save").
- Keep them **simple**: actors, use cases, and a line between each actor and the use cases it takes part in. Do **not** use `«include»`, `«extend»` or actor generalization.
- Each member writes a **use-case description** (the Lecture 8 template: name, primary actor, preconditions, main success scenario, extensions, postconditions; "extensions" here means the alternative paths, not «extend») for the use case of their sequence diagram.

### 6.2 Class diagram — *what the system is made of*

- One class diagram of the **domain**, the **services** and the **storage** classes. Leave out UI components.
- Every class with its attributes and operations, their **visibility** (`+ - #`) and their **types**.
- The right UML relationship for each link: generalization, realization, association, aggregation, composition, dependency, with **multiplicities**.
- Abstract classes and interfaces marked as such.

### 6.3 Sequence diagrams — *how the objects work together in one scenario*

- **One sequence diagram per member** (3, or 4 for the group of 4), each for **a different use case**, taken from **the member's own use-case diagram**. Choose use cases where several objects work together, not ones that only read a value.
- Each member owns their sequence diagram and the code behind it, and presents both. Write the owner's name above each diagram.
- Each diagram starts with the **actor**, goes through the **UI**, the **service** and the **domain objects**, and comes back to the actor with what they see.
- Participants are objects named `objectName: ClassName`. Apart from the actor's actions on the screen, every message is a **method that exists in your code**, with its real name.
- Across your diagrams, use **at least two different fragments** (`alt`, `opt`, `loop`, `break`, `par`), each where the code really has the matching `if`, `for` or early `return`.
- Show the path where **a rule is refused** in at least one diagram.

---

## 7. Documents

Your repository contains a `README.md` and a `docs/` folder.

| File | What it contains |
|---|---|
| `README.md` | The project in 3 sentences, the members, **how to install and run** the app (`npm install`, `npm run dev`), and screenshots |
| `docs/use-cases.md` | One section per member: their area, their use-case diagram (or its image), and their use-case description |
| `docs/class-diagram.md` | The class diagram, and below it one sentence per relationship: why this relationship and this multiplicity |
| `docs/sequence-diagrams.md` | The sequence diagrams. Above each: the use case it shows and its owner. Below each: the code file and method it matches |
| `docs/architecture.md` | The architecture diagram (your layers and their folders), the job of each layer, and the path of **one user action** from the click to the domain rule and back to the screen |
| `docs/oop-principles.md` | A table: each principle P1 to P7, **where** it is in the code (`file:line`), and **why** you used it there |

The worked example contains a model of each of these files.

---

## 8. Repository Structure

```text
your-project/
├── README.md
├── docs/
│   ├── use-cases.md
│   ├── class-diagram.md
│   ├── sequence-diagrams.md
│   ├── architecture.md
│   └── oop-principles.md
├── package.json
├── tsconfig.json
└── src/
    ├── domain/       ← one file per class
    ├── services/
    ├── storage/
    ├── ui/           ← your screens
    ├── app.ts        ← creates the repositories and services, and connects them
    └── main.ts       ← the entry point Vite loads: imports your screens
```

Vite adds its own files (`index.html`, `public/`…). Keep them, delete the demo files it creates (`counter.ts`…), but `domain/`, `services/` and `storage/` must exist.

> **Draw first, then code, then update the diagram.** Start with the use cases, then the class diagram, then write the domain classes and the services, and put the UI on top last. A group that starts with the screens usually ends with its rules spread across the components.

---

## 9. The Presentation

**Every member speaks**, and each member presents **their own** diagrams. Present in this order:

1. **The problem:** what the software does, and why it is useful.
2. **Live demo:** a real scenario in the app, then **one rule refused** live.
3. **Architecture:** your layers, and the path of one click from the screen to the domain and back.
4. **Class diagram:** from the most important class outward: each relationship, and why.
5. **Each member's part:** their use-case diagram (the actors and goals of their area), then their sequence diagram for one of those use cases, then the code that implements it, side by side.

After the presentation, any member may be asked about any part of the project, not only their own. Be ready for questions like:

- "Show me the line of code for this arrow of the class diagram."
- "Where is this rule enforced? What happens if the UI does not check it?"
- "Why is this an abstract class and not an interface?"
- "We add a new kind of product. Which classes do you add, and which do you change?"

---

## 10. Grading Criteria

- **Functional software:** every use case works from the UI, rules are refused with a message, the app starts with sample data, and `npm run build` succeeds with 0 errors.
- **OOP principles P1–P7:** all present, each used for a real reason, and explained in `docs/oop-principles.md`.
- **Architecture:** the layers are respected, the domain does not depend on the UI, and `docs/architecture.md` explains it.
- **Use-case diagrams and descriptions:** one per member, correct UML, goals rather than screens, together they cover the whole app, and they match it.
- **Class diagram:** correct UML, the right relationships and multiplicities, and it matches the code.
- **Sequence diagrams:** correct UML, real method names, fragments where the code has them, and they match the code.
- **Presentation and answers:** a working demo, clear explanations, and every member able to answer.
- **A plus:** data that survives a restart, saved in `storage/` behind the repository interface.

> A beautiful app with its rules inside the screens is weak work. A plain app that works, on clean classes that match the diagrams, is strong work.

The grade is the same for the whole group, unless the commit history or the questions show that a member did not take part. Each member must be able to explain their own use-case diagram, their sequence diagram and its code.

---

## 11. Checklist Before You Submit

- [ ] The app runs from the steps in `README.md`, on a computer that is not yours
- [ ] Each member has a use-case diagram, a use-case description and a sequence diagram, all for their own area
- [ ] Every use case of every use-case diagram works in the app
- [ ] Each rule is refused with a message, and is checked in the domain (or the service), not only in the UI
- [ ] The app starts with sample data
- [ ] `npm run build` succeeds with 0 errors
- [ ] `domain/` imports nothing from `ui/` or `storage/`
- [ ] Every principle P1–P7 appears in `docs/oop-principles.md` with a `file:line` and a reason
- [ ] The class diagram has the same classes, fields and methods as the code
- [ ] Every message of every sequence diagram is a real method of the code
- [ ] Each sequence diagram has its use case, its owner and its code reference
- [ ] Every member has commits in the history
