import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { EChartsOption } from 'echarts';
import { NgxEchartsDirective } from 'ngx-echarts';
import { IonButton, IonContent, IonFooter, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-chart3',
  templateUrl: 'chart3.html',
  styleUrl: './chart3.scss',
  imports: [NgxEchartsDirective, IonHeader, IonToolbar, IonTitle, IonContent, IonFooter, IonButton],
})
export class Chart3Page {
  readonly running = signal(false);
  options: EChartsOption = {
    series: [
      {
        type: 'gauge',
        detail: { formatter: '{value}%' },
        data: [{ value: 50, name: 'Sensor' }],
      },
    ],
  };
  readonly datas = signal<EChartsOption>({});
  private interval: number | null = null;

  start(): void {
    this.running.set(true);
    this.interval = window.setInterval(() => {
      this.datas.set({
        series: [
          {
            data: [{ value: Number((Math.random() * 100).toFixed(1)) }],
          },
        ],
      });
    }, 2000);
  }

  stop(): void {
    this.running.set(false);
    if (this.interval) {
      clearInterval(this.interval);
    }
  }
}
