import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-json-section',
  imports: [JsonPipe],
  templateUrl: './json-section.html',
  styleUrl: './json-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JsonSection {
  public readonly title = input('Dados:');
  public readonly data = input<unknown>({});
}
