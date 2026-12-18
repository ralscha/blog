import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { IEarthquake } from '../protos/earthquake';
import { EarthquakeService } from '../earthquake.service';
import { DetailComponent } from '../detail/detail.component';
import {
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-protobuf',
  templateUrl: './protobuf.page.html',
  imports: [
    DetailComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonList,
    IonItem,
    IonLabel,
  ],
})
export class ProtobufPage implements OnInit {
  readonly earthquakes = signal<IEarthquake[]>([]);
  private readonly earthquakeService = inject(EarthquakeService);

  doRefresh(event: Event): void {
    this.earthquakeService.refresh().subscribe(() => {
      this.earthquakeService.fetchProtobuf().subscribe((data) => {
        this.earthquakes.set(data);
        (event as CustomEvent).detail.complete();
      });
    });
  }

  ngOnInit(): void {
    this.earthquakeService.fetchProtobuf().subscribe((data) => {
      this.earthquakes.set(data);
    });
  }
}
