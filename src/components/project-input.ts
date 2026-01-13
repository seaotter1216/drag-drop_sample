/// <reference path="base-component.ts"/>
/// <reference path="../util/validation.ts"/>
/// <reference path="../state/project-state.ts"/>

namespace App {
  export class ProjectInput extends Component<HTMLDivElement, HTMLFormElement> {
    private titleElement: HTMLInputElement;
    private descriptionElement: HTMLInputElement;
    private peopleNumElement: HTMLInputElement;

    constructor() {
      super("project-input", "app", "user-input", true);
      this.titleElement = <HTMLInputElement>(
        this.childElement.querySelector("#title")
      );
      this.descriptionElement = <HTMLInputElement>(
        this.childElement.querySelector("#description")
      );
      this.peopleNumElement = <HTMLInputElement>(
        this.childElement.querySelector("#people")
      );

      this.configure();
    }

    configure() {
      this.childElement.addEventListener(
        "submit",
        this.submitHandler.bind(this)
      );
    }

    renderContent(): void {}
    private submitHandler(event: Event) {
      event.preventDefault(); // http 요청을 전송하는 기본값 양식 제출을 방지, 새로고침 방지
      const userInputResult = this.gatherUserInputInfo();
      // 튜플인지 void 인지 체크하고 튜플 시 로직 실행해야함
      // 타입스크립트 튜플도 자바스크립트 관점에선 그냥 배열이란 점을 이용
      if (Array.isArray(userInputResult)) {
        const [title, desc, peopleNum] = userInputResult;
        console.log(`projectStateManager`);
        console.log(title, desc, peopleNum);
        projectStateManager.addProject({
          title: title,
          description: desc,
          peopleNumber: peopleNum,
          status: ProjectStatus.ACTIVE,
        });
        this.clearInput();
      }
    }

    // 튜플 반환
    // 검증 진행
    private gatherUserInputInfo(): [string, string, number] | void {
      const title = this.titleElement.value;
      const desc = this.descriptionElement.value;
      const peopleNum = parseInt(this.peopleNumElement.value);
      if (
        !validate({
          target: title,
          required: true,
          maxLength: 20,
          minLength: 1,
        })
      ) {
        alert("타이틀 값이 유효하지 않습니다.");
        return;
      }
      if (
        !validate({
          target: desc,
          required: true,
          maxLength: 100,
          minLength: 1,
        })
      ) {
        alert("상세 설명 값이 유효하지 않습니다.");
        return;
      }
      if (!validate({ target: peopleNum, required: true, max: 10, min: 1 })) {
        alert("인원 수 값이 유효하지 않습니다.");
        return;
      }
      return [title, desc, peopleNum];
    }

    private clearInput() {
      this.titleElement.value = "";
      this.descriptionElement.value = "";
      this.peopleNumElement.value = "";
    }
  }
}
