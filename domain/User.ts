export type Role = "student" | "teacher";

export abstract class User {
    private readonly id: string;
    private readonly name: string;
    private readonly email: string;
    private readonly passwordHash: string;
    private readonly role: Role;

    constructor(
        id: string,
        name: string,
        email: string,
        passwordHash: string,
        role: Role
    ) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role;
    }

    getId(): string {
        return this.id;
    }

    getName(): string {
        return this.name;
    }

    getEmail(): string {
        return this.email;
    }

    getRole(): Role {
        return this.role;
    }

    // Tell, don't ask: the user checks the password, the hash is never exposed.
    checkPassword(
        enteredPassword: string,
        verify: (entered: string, stored: string) => boolean
    ): boolean {
        return verify(enteredPassword, this.passwordHash);
    }
}
