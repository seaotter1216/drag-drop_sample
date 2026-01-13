namespace App {
  // ProjectItem 이 구현
  export interface Draggable {
    dragStartHandler(event: DragEvent): void;
    dragEndHandler(event: DragEvent): void;
  }

  // ProjectList 가 구현
  export interface DragTarget {
    dragOverHandler(event: DragEvent): void; // 드래그 중 로직
    dropHandler(event: DragEvent): void; // 드랍 후 데이터 후처리
    dragLeaveHandler(event: DragEvent): void; // 지정된 요소 외에 드랍하거나 취소(롤백) 처리할 때
  }
}
