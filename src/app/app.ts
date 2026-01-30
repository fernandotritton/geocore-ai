import { Component } from '@angular/core';
import { SmartMapComponent } from './components/smart-map/smart-map.component';

@Component({
  selector: 'app-root',
  imports: [SmartMapComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
}
