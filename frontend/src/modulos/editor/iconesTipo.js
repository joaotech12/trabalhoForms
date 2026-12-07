// Ícone de cada tipo de pergunta no editor (a lista dos tipos fica em services/tipos.js)
import { AlignLeft, AtSign, Calendar, CircleDot, Gauge, Hash, List, Smile, SquareCheck, ToggleLeft, Type } from 'lucide-vue-next';

const ICONES = {
  texto: Type,
  paragrafo: AlignLeft,
  email: AtSign,
  numero: Hash,
  data: Calendar,
  unica: CircleDot,
  multipla: SquareCheck,
  lista: List,
  simnao: ToggleLeft,
  nps: Gauge,
  csat: Smile,
};

export const iconeDoTipo = (tipo) => ICONES[tipo] ?? Type;
