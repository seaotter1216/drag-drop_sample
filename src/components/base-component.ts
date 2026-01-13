namespace App {
  export abstract class Component<T extends HTMLElement, U extends HTMLElement> {
    private templateElement: HTMLTemplateElement;
    protected hostElement: T;
    childElement: U;

    constructor(
      templateId: string,
      hostElementId: string,
      elementId?: string,
      insertAsStart?: boolean
    ) {
      this.templateElement = <HTMLTemplateElement>(
        document.getElementById(templateId)
      );
      this.hostElement = document.getElementById(hostElementId) as T;
      const importedNode = document.importNode(
        this.templateElement.content,
        true
      );
      this.childElement = <U>importedNode.firstElementChild;
      if (elementId) {
        this.childElement.id = elementId;
      }

      this.attach(insertAsStart);
    }

    attach(insertAsStart?: boolean) {
      this.hostElement.insertAdjacentElement(
        insertAsStart ? "afterbegin" : "beforeend",
        this.childElement
      );
    }

    abstract configure(): void;
    abstract renderContent(): void;
  }
}
