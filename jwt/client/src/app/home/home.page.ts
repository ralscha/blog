import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  computed,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../auth.service';
import { JwtHelperService } from '@auth0/angular-jwt';
import { environment } from '../../environments/environment';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { exitOutline } from 'ionicons/icons';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-home',
  templateUrl: './home.page.html',
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent],
})
export class HomePage implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly httpClient = inject(HttpClient);

  private readonly jwtHelper = inject(JwtHelperService);
  private readonly token = toSignal(this.authService.authUserObservable);
  readonly user = computed(() => {
    const jwt = this.token();
    return jwt ? this.jwtHelper.decodeToken(jwt)?.sub : null;
  });
  readonly message = signal<string | null>(null);

  constructor() {
    addIcons({ exitOutline });
  }

  ngOnInit(): void {
    this.httpClient.get(`${environment.serverURL}/secret`, { responseType: 'text' }).subscribe(
      (text) => this.message.set(text),
      (err) => console.log(err),
    );
  }

  logout(): void {
    this.authService.logout();
  }
}
