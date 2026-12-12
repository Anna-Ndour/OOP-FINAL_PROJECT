export class answerOption {
  private id: string;
  private label: string;
  private isCorrect: boolean;
  constructor(id: string, label: string, isCorrect: boolean) {
    this.id = id;
    this.label = label;
    this.isCorrect = isCorrect;
  }
  getId(): string { return this.id; }
  getLabel(): string { return this.label; }
  isCorrectOption(): boolean { return this.isCorrect; }
}
