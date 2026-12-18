import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TodoService } from '../../services/todo.service';
import { Todo } from '../../todo';
import { FormsModule, NgForm } from '@angular/forms';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonList,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { trashOutline } from 'ionicons/icons';
import { addIcons } from 'ionicons';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-edit',
  templateUrl: './edit.page.html',
  styleUrl: './edit.page.scss',
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonButton,
    IonIcon,
    IonContent,
    IonList,
    FormsModule,
    IonItem,
    IonInput,
  ],
})
export class EditPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly todoService = inject(TodoService);
  private readonly router = inject(Router);

  readonly todo = signal<Todo | undefined>(undefined);

  constructor() {
    addIcons({ trashOutline });
  }

  async ngOnInit(): Promise<void> {
    const todoId = this.route.snapshot.paramMap.get('id');
    if (todoId) {
      this.todo.set(await this.todoService.getTodo(todoId));
    } else {
      this.todo.set({
        id: '',
        subject: '',
        description: '',
        ts: 0,
      });
    }
  }

  deleteTodo(): void {
    const todo = this.todo();
    if (todo?.id) {
      this.todoService.deleteTodo(todo);
    }
    this.router.navigateByUrl('/');
  }

  save(form: NgForm): void {
    const todo = this.todo();
    if (todo) {
      this.todoService.save({
        ...todo,
        subject: form.value.subject,
        description: form.value.description,
      });
    }
    this.router.navigateByUrl('/');
  }
}
