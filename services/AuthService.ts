import type { User } from "../domain/User";
import type { MySQLRepository } from "../storage/MySQLRepository";

export type AuthResult =
    | { ok: true; user: User }
    | { ok: false; reason: string };

export class AuthService {
    private readonly userRepository: MySQLRepository<User>;
    private readonly verifyPassword: (
        enteredPassword: string,
        storedPassword: string
    ) => boolean;

    constructor(
        userRepository: MySQLRepository<User>,
        verifyPassword: (
            enteredPassword: string,
            storedPassword: string
        ) => boolean
    ) {
        this.userRepository = userRepository;
        this.verifyPassword = verifyPassword;
    }

    // Diagram: find user -> verify password and role -> login or reason.
    authenticate(email: string, password: string): AuthResult {
        const user = this.userRepository.findByEmail(email);
        if (user === undefined) {
            return { ok: false, reason: "Account not found" };
        }
        if (!user.checkPassword(password, this.verifyPassword)) {
            return { ok: false, reason: "Access denied" };
        }
        // Sequence diagram: "Verify password and role" — only a Student can
        // take a quiz; a teacher is refused with a message.
        if (user.getRole() !== "student") {
            return { ok: false, reason: "Access denied" };
        }
        return { ok: true, user: user };
    }
}
