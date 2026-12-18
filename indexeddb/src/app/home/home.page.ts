import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FilterPage } from '../filter/filter.page';
import { EarthquakeService } from '../earthquake.service';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
  LoadingController,
  ModalController,
} from '@ionic/angular';
import { Filter } from '../filter-interface';
import { Earthquake } from '../earthquake';
import {
  CdkFixedSizeVirtualScroll,
  CdkVirtualForOf,
  CdkVirtualScrollViewport,
} from '@angular/cdk/scrolling';
import { DetailComponent } from '../detail/detail.component';
import { DecimalPipe } from '@angular/common';
import { addIcons } from 'ionicons';
import { optionsOutline, arrowDownOutline } from 'ionicons/icons';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  imports: [
    CdkVirtualScrollViewport,
    CdkFixedSizeVirtualScroll,
    CdkVirtualForOf,
    DetailComponent,
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonNote,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonList,
    IonItem,
    IonLabel,
  ],
})
export class HomePage implements OnInit {
  readonly earthquakes = signal<Earthquake[]>([]);
  readonly elapsedTime = signal<number | null>(null);
  geoWatchId!: number;
  readonly filter = signal<Filter>({
    mag: {
      lower: -1,
      upper: 10,
    },
    distance: {
      lower: 0,
      upper: 20000,
    },
    time: '-1',
    sort: 'time',
    myLocation: {
      latitude: 0,
      longitude: 0,
    },
  });
  private readonly earthquakeService = inject(EarthquakeService);
  private readonly modalCtrl = inject(ModalController);
  private readonly loadingCtrl = inject(LoadingController);

  constructor() {
    addIcons({ optionsOutline, arrowDownOutline });
  }

  ngOnInit(): void {
    const storedFilter = localStorage.getItem('filter');
    if (storedFilter) {
      this.filter.set(JSON.parse(storedFilter));
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.filter.update((filter) => ({ ...filter, myLocation: position.coords }));

        this.earthquakeService
          .initProvider()
          .then(() => this.filterEarthquakes())
          .catch((err) => console.log(err));
      },
      () => {
        this.filter.update((filter) => ({
          ...filter,
          myLocation: { longitude: 7.5663964, latitude: 46.9268287 },
        }));
        this.earthquakeService
          .initProvider()
          .then(() => this.filterEarthquakes())
          .catch((err) => console.log(err));
      },
    );

    if (this.geoWatchId) {
      navigator.geolocation.clearWatch(this.geoWatchId);
    }

    this.geoWatchId = navigator.geolocation.watchPosition((position) => {
      this.filter.update((filter) => ({ ...filter, myLocation: position.coords }));
    });
  }

  doRefresh(event: Event): void {
    this.earthquakeService
      .initProvider()
      .then(() => this.filterEarthquakes(true))
      .then(() => (event as CustomEvent).detail.complete());
  }

  async filterEarthquakes(hideLoading = false): Promise<void> {
    localStorage.setItem('filter', JSON.stringify(this.filter()));

    let loading = null;

    if (!hideLoading) {
      loading = await this.loadingCtrl.create({
        message: 'Please wait...',
      });
      await loading.present();
    }

    const start = performance.now();
    this.earthquakes.set(await this.earthquakeService.filter(this.filter()));
    this.elapsedTime.set(performance.now() - start);

    if (loading) {
      loading.dismiss();
    }
  }

  async presentFilterPage(): Promise<void> {
    const filterPage = await this.modalCtrl.create({
      component: FilterPage,
      componentProps: { filter: this.filter() },
    });

    await filterPage.present();
    const event = await filterPage.onDidDismiss();

    if (event && event.data) {
      this.filter.set(event.data);
      await this.filterEarthquakes();
    }
  }
}
