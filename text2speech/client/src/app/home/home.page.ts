import {
  ChangeDetectionStrategy,
  Component,
  inject,
  computed,
  linkedSignal,
  signal,
} from '@angular/core';
import { environment } from '../../environments/environment';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonRange,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToolbar,
  LoadingController,
} from '@ionic/angular';
import { FormsModule } from '@angular/forms';

declare type Voice = { name: string; gender: string; language: string };
declare type SpeakRequest = {
  language: string;
  voice: string;
  text: string;
  pitch: number;
  speakingRate: number;
};

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
  imports: [
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonItem,
    IonSelect,
    IonSelectOption,
    IonLabel,
    IonRange,
    IonTextarea,
    IonButton,
  ],
})
export class HomePage {
  private readonly voicesResponse = signal<Voice[]>([]);
  readonly languages = computed(() =>
    [...new Set(this.voicesResponse().map((v) => v.language))].sort(),
  );
  readonly genders = computed(() =>
    [...new Set(this.voicesResponse().map((v) => v.gender))].sort(),
  );
  readonly selectedLanguage = linkedSignal(
    () =>
      this.languages().find((language) => language.startsWith('en-')) ??
      this.languages()[0] ??
      null,
  );
  readonly selectedGender = linkedSignal(() =>
    this.genders().includes('FEMALE') ? 'FEMALE' : (this.genders()[0] ?? null),
  );
  readonly voices = computed(() => {
    const gender = this.selectedGender();
    const language = this.selectedLanguage();
    return this.voicesResponse().filter(
      (v) => (!gender || v.gender === gender) && (!language || v.language === language),
    );
  });
  readonly selectedVoice = linkedSignal(() => this.voices()[0]?.name ?? null);
  pitch = 0;
  speakingRate = 1;
  text = 'Text to speak';
  readonly selectedClientVoice = signal<SpeechSynthesisVoice | null>(null);
  readonly clientVoices = signal<SpeechSynthesisVoice[]>([]);
  private readonly loadingController = inject(LoadingController);

  constructor() {
    this.loadVoices();
    this.updateClientVoices();
    speechSynthesis.onvoiceschanged = () => this.updateClientVoices();
  }

  async speakWithWebSpeechAPI(): Promise<void> {
    const utterance = new SpeechSynthesisUtterance(this.text);
    utterance.voice = this.selectedClientVoice();
    speechSynthesis.speak(utterance);
  }

  async speakWithGoogle(): Promise<void> {
    const language = this.selectedLanguage();
    const voice = this.selectedVoice();
    if (language === null || voice === null) {
      return Promise.reject('no language or voice selected');
    }

    const requestBody: SpeakRequest = {
      language,
      voice,
      text: this.text,
      pitch: this.pitch,
      speakingRate: this.speakingRate,
    };

    const loadingElement = await this.loadingController.create({
      message: 'Generating mp3...',
      spinner: 'crescent',
    });
    await loadingElement.present();

    let mp3Blob: Blob | null = null;
    try {
      const response = await fetch(`${environment.SERVER_URL}/speak`, {
        body: JSON.stringify(requestBody),
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'POST',
      });
      if (!response.ok) {
        throw new Error(`Text-to-Speech request failed with status ${response.status}`);
      }
      mp3Blob = await response.blob();
    } finally {
      await loadingElement.dismiss();
    }

    if (mp3Blob !== null) {
      const audioUrl = URL.createObjectURL(mp3Blob);
      const audio = new Audio(audioUrl);
      audio.addEventListener('ended', () => URL.revokeObjectURL(audioUrl), { once: true });
      audio.addEventListener('error', () => URL.revokeObjectURL(audioUrl), { once: true });
      await audio.play();
    }
  }

  private async loadVoices(): Promise<void> {
    const response = await fetch(`${environment.SERVER_URL}/voices`);
    this.voicesResponse.set(await response.json());
  }

  private updateClientVoices(): void {
    const voices = speechSynthesis.getVoices().sort((a, b) => a.name.localeCompare(b.name));
    this.clientVoices.set(voices);
    this.selectedClientVoice.update(
      (current) =>
        voices.find((voice) => voice.voiceURI === current?.voiceURI) ??
        voices.find((voice) => voice.lang.startsWith('en-')) ??
        voices[0] ??
        null,
    );
  }
}
