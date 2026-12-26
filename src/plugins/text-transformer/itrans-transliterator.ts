import { EditorInputEventContext, EditorKeyDownEventContext } from '../../app/core';
import { ASCII_CODE, DEV, DEV_CODE, DEV_HALANT } from './itrans-chars.constants';
import { TextTransformerMode } from './text-transformer.service';

export type WordLookupFn = (wordWithSpace: string) => string | undefined;

function isDevanagariConsonant(charCode: number): boolean {
  return (
    (charCode >= DEV_CODE.KA && charCode <= DEV_CODE.HA) ||
    (charCode >= DEV_CODE.QA && charCode <= DEV_CODE.YYA)
  );
}

/**
 * Handles Backspace when the character before the caret is halant (DEV.HALANT),
 * deleting both the halant and its preceding consonant in a single keystroke.
 */
export function handleItransKeyDown(ctx: EditorKeyDownEventContext): boolean {
  if (ctx.keyEvent.key !== 'Backspace' || ctx.caretPos !== ctx.selectionEnd || ctx.caretPos < 1) {
    return false;
  }

  if (ctx.editor.getRangeText(ctx.caretPos - 1, ctx.caretPos) === DEV.HALANT) {
    ctx.keyEvent.preventDefault();
    ctx.editor.replaceRange(Math.max(0, ctx.caretPos - 2), ctx.caretPos, '', 'end');
    return true;
  }

  return false;
}

/**
 * Runs one step of the ITrans combine/KeyFilter state machine.
 * Shared by both instant keystroke mode and buffer-based word/line modes.
 */
function runItransStep(
  typedChar: string,
  Prev_Char: number,
  Sec_Prev_Char: number,
  shiftKey: boolean,
  replace: (charsBeforeCaret: number, text: string) => boolean,
  handleWordBoundary: (stripTrailingHalant: boolean) => boolean
): boolean {
  const keyCode = typedChar === '\n' ? ASCII_CODE.ENTER : typedChar.charCodeAt(0);

  const combine = (Cur_Char: number): boolean => {
    if (Prev_Char === DEV_CODE.HALANT) {
      switch (Cur_Char) {
        case ASCII_CODE.SPACE:
        case ASCII_CODE.ENTER:
          return handleWordBoundary(true);
        case ASCII_CODE.DOT:
          switch (Sec_Prev_Char) {
            case DEV_CODE.KA:   return replace(3, DEV_HALANT.QA);
            case DEV_CODE.KHA:  return replace(3, DEV_HALANT.KHHA);
            case DEV_CODE.GA:   return replace(3, DEV_HALANT.GHHA);
            case DEV_CODE.JA:   return replace(3, DEV_HALANT.ZA);
            case DEV_CODE.DDA:  return replace(3, DEV_HALANT.DDDHA);
            case DEV_CODE.DDHA: return replace(3, DEV_HALANT.RHA);
            case DEV_CODE.NA:   return replace(3, DEV_HALANT.NNNA);
            case DEV_CODE.PHA:  return replace(3, DEV_HALANT.FA);
            case DEV_CODE.YA:   return replace(3, DEV_HALANT.YYA);
            case DEV_CODE.RA:   return replace(3, DEV_HALANT.RRA);
            case DEV_CODE.LLA:  return replace(3, DEV_HALANT.LLLA);
            default:            return replace(1, DEV.NUKTA);
          }
        case DEV_CODE.A:         return replace(2, '');
        case DEV_CODE.AA:        return replace(2, DEV.MATRA_AA);
        case DEV_CODE.I:         return replace(2, DEV.MATRA_I);
        case DEV_CODE.II:        return replace(2, DEV.MATRA_II);
        case DEV_CODE.U:         return replace(2, DEV.MATRA_U);
        case DEV_CODE.UU:        return replace(2, DEV.MATRA_UU);
        case DEV_CODE.VOCALIC_R:
          if (Sec_Prev_Char === DEV_CODE.LLA) {
            return replace(3, DEV.MATRA_VOCALIC_L);
          }
          return replace(2, DEV.MATRA_VOCALIC_R);
        case DEV_CODE.VOCALIC_L: return replace(2, DEV.MATRA_VOCALIC_L);
        case DEV_CODE.CANDRA_E:  return replace(2, DEV.MATRA_CANDRA_E);
        case DEV_CODE.E:         return replace(2, DEV.MATRA_E);
        case DEV_CODE.CANDRA_O:  return replace(2, DEV.MATRA_CANDRA_O);
        case DEV_CODE.O:         return replace(2, DEV.MATRA_O);
        case DEV_CODE.HA:
          switch (Sec_Prev_Char) {
            case DEV_CODE.KA:  return replace(3, DEV_HALANT.KHA);
            case DEV_CODE.GA:  return replace(3, DEV_HALANT.GHA);
            case DEV_CODE.CA:  return replace(3, DEV_HALANT.CHA);
            case DEV_CODE.JA:  return replace(3, DEV_HALANT.JHA);
            case DEV_CODE.TTA: return replace(3, DEV_HALANT.TTHA);
            case DEV_CODE.DDA: return replace(3, DEV_HALANT.DDHA);
            case DEV_CODE.TA:  return replace(3, DEV_HALANT.THA);
            case DEV_CODE.DA:  return replace(3, DEV_HALANT.DHA);
            case DEV_CODE.PA:  return replace(3, DEV_HALANT.PHA);
            case DEV_CODE.BA:  return replace(3, DEV_HALANT.BHA);
            case DEV_CODE.SA:  return replace(3, DEV_HALANT.SHA);
            case DEV_CODE.SHA: return replace(3, DEV_HALANT.SSA);
            default:           return replace(1, DEV_HALANT.HA);
          }
        case DEV_CODE.YA:
          if (Sec_Prev_Char === DEV_CODE.GA) {
            return replace(3, DEV_HALANT.JNYA);
          }
          return replace(1, DEV_HALANT.YA);
        default:
          if(Sec_Prev_Char === DEV_CODE.RA && isDevanagariConsonant(Cur_Char))
            return replace(1, String.fromCodePoint(Cur_Char)+DEV.HALANT);
      }
    } else {
      switch (Cur_Char) {
        case ASCII_CODE.SPACE:
        case ASCII_CODE.ENTER:
          return handleWordBoundary(false);
        case ASCII_CODE.DOT:
          switch (Prev_Char) {
            case ASCII_CODE.DOT: return replace(2, DEV.DANDA);
            case DEV_CODE.DANDA: return replace(2, DEV.DOUBLE_DANDA);
          }
          break;
        case ASCII_CODE.UPPER_M:
          switch (Prev_Char) {
            case DEV_CODE.CANDRA_O: return replace(2, DEV.OM);
            case DEV_CODE.UU:
              if (Sec_Prev_Char === DEV_CODE.AA) {
                return replace(3, DEV.OM);
              }
              break;
          }
          break;
        case DEV_CODE.CANDRABINDU:
          if (Prev_Char === DEV_CODE.UU) {
            return replace(2, DEV.OM);
          }
          break;
        case DEV_CODE.A:
          switch (Prev_Char) {
            case ASCII_CODE.DOT: return replace(2, DEV.AVAGRAHA);
            case DEV_CODE.A:     return replace(2, DEV.AA);
            default:
              if (isDevanagariConsonant(Prev_Char)) {
                return replace(1, DEV.MATRA_AA);
              }
              break;
          }
          break;
        case DEV_CODE.I:
          switch (Prev_Char) {
            case DEV_CODE.A:        return replace(2, DEV.AI);
            case DEV_CODE.I:        return replace(2, DEV.II);
            case DEV_CODE.MATRA_I:  return replace(2, DEV.MATRA_II);
            case DEV_CODE.MATRA_AI: return replace(2, DEV.II);
            default:
              if (isDevanagariConsonant(Prev_Char)) {
                return replace(1, DEV.MATRA_AI);
              }
              break;
          }
          break;
        case DEV_CODE.U:
          switch (Prev_Char) {
            case DEV_CODE.A:       return replace(2, DEV.AU);
            case DEV_CODE.U:       return replace(2, DEV.UU);
            case DEV_CODE.O:       return replace(2, DEV.AU);
            case DEV_CODE.MATRA_U: return replace(2, DEV.MATRA_UU);
            case DEV_CODE.MATRA_O: return replace(2, DEV.MATRA_AU);
            default:
              if (isDevanagariConsonant(Prev_Char)) {
                return replace(1, DEV.MATRA_AU);
              }
              break;
          }
          break;
        case DEV_CODE.VOCALIC_R:
          switch (Prev_Char) {
            case DEV_CODE.VOCALIC_R:       return replace(2, DEV.VOCALIC_RR);
            case DEV_CODE.VOCALIC_L:       return replace(2, DEV.VOCALIC_LL);
            case DEV_CODE.LLA:
              if (Sec_Prev_Char === DEV_CODE.HALANT) {
                return replace(3, DEV.MATRA_VOCALIC_L);
              }
              return replace(2, DEV.VOCALIC_L);
            case DEV_CODE.MATRA_VOCALIC_R: return replace(2, DEV.MATRA_VOCALIC_RR);
            case DEV_CODE.MATRA_VOCALIC_L: return replace(2, DEV.MATRA_VOCALIC_LL);
          }
          break;
        case DEV_CODE.VOCALIC_L:
          return replace(1, DEV.VOCALIC_L);
        case DEV_CODE.E:
          switch (Prev_Char) {
            case ASCII_CODE.TILDE:
              if (Sec_Prev_Char === DEV_CODE.HALANT) {
                return replace(3, DEV.MATRA_SHORT_E);
              }
              return replace(2, DEV.SHORT_E);
            case DEV_CODE.E:       return replace(2, DEV.II);
            case DEV_CODE.MATRA_E: return replace(2, DEV.MATRA_II);
          }
          break;
        case DEV_CODE.O:
          switch (Prev_Char) {
            case ASCII_CODE.TILDE:
              if (Sec_Prev_Char === DEV_CODE.HALANT) {
                return replace(3, DEV.MATRA_SHORT_O);
              }
              return replace(2, DEV.SHORT_O);
            case ASCII_CODE.DOT:   return replace(2, DEV.ABBREVIATION);
            case DEV_CODE.O:       return replace(2, DEV.UU);
            case DEV_CODE.MATRA_O: return replace(2, DEV.MATRA_UU);
          }
          break;
        case DEV_CODE.NNA:
          if (Prev_Char === ASCII_CODE.DOT) return replace(2, DEV.CANDRABINDU);
          return replace(1, DEV_HALANT.NNA);
        case DEV_CODE.NA:
          if (Prev_Char === ASCII_CODE.DOT) return replace(2, DEV.ANUSVARA);
          return replace(1, DEV_HALANT.NA);
        case DEV_CODE.MA:
          if (Prev_Char === ASCII_CODE.DOT) return replace(2, DEV.ANUSVARA);
          return replace(1, DEV_HALANT.MA);
        case DEV_CODE.YA:
          return replace(1, DEV_HALANT.YA);
        case DEV_CODE.HA:
          switch (Prev_Char) {
            case ASCII_CODE.DOT:     return replace(2, DEV.HALANT);
            case ASCII_CODE.UPPER_C:
            case ASCII_CODE.LOWER_C: return replace(2, DEV_HALANT.CA);
            default:                 return replace(1, DEV_HALANT.HA);
          }
      }
    }

    if (Cur_Char !== keyCode) {
      return replace(1, String.fromCharCode(Cur_Char));
    }
    return false;
  };

  switch (keyCode) {
    case ASCII_CODE.ENTER:      return !shiftKey && combine(ASCII_CODE.ENTER);
    case ASCII_CODE.SPACE:      return !shiftKey && combine(ASCII_CODE.SPACE);
    case ASCII_CODE.DOT:        return combine(ASCII_CODE.DOT);
    case ASCII_CODE.DIGIT_0:    return replace(1, DEV.DIGIT_0);
    case ASCII_CODE.DIGIT_1:    return replace(1, DEV.DIGIT_1);
    case ASCII_CODE.DIGIT_2:    return replace(1, DEV.DIGIT_2);
    case ASCII_CODE.DIGIT_3:    return replace(1, DEV.DIGIT_3);
    case ASCII_CODE.DIGIT_4:    return replace(1, DEV.DIGIT_4);
    case ASCII_CODE.DIGIT_5:    return replace(1, DEV.DIGIT_5);
    case ASCII_CODE.DIGIT_6:    return replace(1, DEV.DIGIT_6);
    case ASCII_CODE.DIGIT_7:    return replace(1, DEV.DIGIT_7);
    case ASCII_CODE.DIGIT_8:    return replace(1, DEV.DIGIT_8);
    case ASCII_CODE.DIGIT_9:    return replace(1, DEV.DIGIT_9);
    case ASCII_CODE.UPPER_A:    return combine(DEV_CODE.AA);
    case ASCII_CODE.UPPER_D:    return replace(1, DEV_HALANT.DDA);
    case ASCII_CODE.UPPER_E:    return combine(DEV_CODE.CANDRA_E);
    case ASCII_CODE.UPPER_G:    return replace(1, DEV_HALANT.NGA);
    case ASCII_CODE.UPPER_H:    return replace(1, DEV.VISARGA);
    case ASCII_CODE.UPPER_I:    return combine(DEV_CODE.II);
    case ASCII_CODE.UPPER_J:    return replace(1, DEV_HALANT.NYA);
    case ASCII_CODE.UPPER_L:    return replace(1, DEV_HALANT.LLA);
    case ASCII_CODE.UPPER_M:    return combine(ASCII_CODE.UPPER_M);
    case ASCII_CODE.UPPER_N:    return combine(DEV_CODE.NNA);
    case ASCII_CODE.UPPER_O:    return combine(DEV_CODE.CANDRA_O);
    case ASCII_CODE.UPPER_R:    return combine(DEV_CODE.VOCALIC_R);
    case ASCII_CODE.UPPER_S:    return replace(1, DEV_HALANT.SHA);
    case ASCII_CODE.UPPER_T:    return replace(1, DEV_HALANT.TTA);
    case ASCII_CODE.UPPER_U:    return combine(DEV_CODE.UU);
    case ASCII_CODE.UPPER_V:    return replace(1, DEV_HALANT.VA);
    case ASCII_CODE.UPPER_W:    return replace(1, DEV_HALANT.VA);
    case ASCII_CODE.UPPER_Y:    return replace(1, DEV_HALANT.YA);
    case ASCII_CODE.UNDERSCORE: return replace(1, ' ');
    case ASCII_CODE.LOWER_A:    return combine(DEV_CODE.A);
    case ASCII_CODE.LOWER_B:    return replace(1, DEV_HALANT.BA);
    case ASCII_CODE.LOWER_D:    return replace(1, DEV_HALANT.DA);
    case ASCII_CODE.LOWER_E:    return combine(DEV_CODE.E);
    case ASCII_CODE.LOWER_F:    return replace(1, DEV_HALANT.PHA);
    case ASCII_CODE.LOWER_G:    return replace(1, DEV_HALANT.GA);
    case ASCII_CODE.LOWER_H:    return combine(DEV_CODE.HA);
    case ASCII_CODE.LOWER_I:    return combine(DEV_CODE.I);
    case ASCII_CODE.LOWER_J:    return replace(1, DEV_HALANT.JA);
    case ASCII_CODE.LOWER_K:    return replace(1, DEV_HALANT.KA);
    case ASCII_CODE.LOWER_L:    return replace(1, DEV_HALANT.LA);
    case ASCII_CODE.LOWER_M:    return combine(DEV_CODE.MA);
    case ASCII_CODE.LOWER_N:    return combine(DEV_CODE.NA);
    case ASCII_CODE.LOWER_O:    return combine(DEV_CODE.O);
    case ASCII_CODE.LOWER_P:    return replace(1, DEV_HALANT.PA);
    case ASCII_CODE.LOWER_Q:    return replace(1, DEV_HALANT.QA);
    case ASCII_CODE.LOWER_R:    return replace(1, DEV_HALANT.RA);
    case ASCII_CODE.LOWER_S:    return replace(1, DEV_HALANT.SA);
    case ASCII_CODE.LOWER_T:    return replace(1, DEV_HALANT.TA);
    case ASCII_CODE.LOWER_U:    return combine(DEV_CODE.U);
    case ASCII_CODE.LOWER_V:    return replace(1, DEV_HALANT.VA);
    case ASCII_CODE.LOWER_W:    return replace(1, DEV_HALANT.VA);
    case ASCII_CODE.LOWER_X:    return replace(1, DEV_HALANT.KSSA);
    case ASCII_CODE.LOWER_Y:    return combine(DEV_CODE.YA);
    case ASCII_CODE.LOWER_Z:    return replace(1, DEV_HALANT.ZA);
    default:                    return false;
  }
}

/**
 * Transliterates a complete Roman ITrans string into Devanagari
 * by replaying the exact character-by-character state machine.
 */
export function transliterateItransString(
  input: string,
  lookupWord?: WordLookupFn
): string {
  let buffer = '';

  for (let i = 0; i < input.length; i++) {
    const typedChar = input[i];
    const prevLen = buffer.length;
    const Prev_Char = prevLen >= 1 ? buffer.charCodeAt(prevLen - 1) : 0;
    const Sec_Prev_Char = prevLen >= 2 ? buffer.charCodeAt(prevLen - 2) : 0;
    buffer += typedChar;

    runItransStep(
      typedChar,
      Prev_Char,
      Sec_Prev_Char,
      false,
      (charsFromEnd, text) => {
        const keep = Math.max(0, buffer.length - charsFromEnd);
        buffer = buffer.slice(0, keep) + text;
        return true;
      },
      (stripTrailingHalant) => {
        buffer = buffer.slice(0, -1);
        if (stripTrailingHalant && buffer.endsWith(DEV.HALANT)) {
          buffer = buffer.slice(0, -1);
        }
        if (lookupWord) {
          let wordOffset = buffer.length;
          while (wordOffset > 0 && !/\s/.test(buffer[wordOffset - 1])) {
            wordOffset--;
          }
          const word = buffer.substring(wordOffset);
          if (word) {
            const replacement = lookupWord(word + ' ');
            if (replacement) {
              const finalText = typedChar === '\n' ? replacement.slice(0, -1) + '\n' : replacement;
              buffer = buffer.slice(0, wordOffset) + finalText;
              return true;
            }
          }
        }
        buffer += typedChar;
        return true;
      }
    );
  }

  return buffer;
}

/**
 * Adapted from ITrans_KeyFilter / combine / compound in hindi_editor.js.
 * Supports 'instant' (live keystroke), 'word' (word boundary), and 'line' (new line boundary) modes.
 */
export function applyItransInput(
  ctx: EditorInputEventContext,
  mode: TextTransformerMode,
  lookupWord?: WordLookupFn
): boolean {
  const inputType = ctx.inputEvent.inputType;
  if (inputType !== 'insertText' && inputType !== 'insertLineBreak') {
    return false;
  }

  const typedChar = inputType === 'insertLineBreak' ? '\n' : (ctx.inputEvent.data ?? '');
  if (typedChar.length !== 1) {
    return false;
  }

  const { start: caretPos, end: selectionEnd } = ctx.editor.getSelectionRange();
  if (caretPos !== selectionEnd || caretPos < 1) {
    return false;
  }

  if (mode === 'word') {
    if (ctx.shiftKey || (typedChar !== ' ' && typedChar !== '\n')) {
      return false;
    }
    const textBefore = ctx.editor.getRangeText(0, caretPos - 1);
    let wordStart = textBefore.length;
    while (wordStart > 0 && !/\s/.test(textBefore[wordStart - 1])) {
      wordStart--;
    }
    const word = textBefore.substring(wordStart);
    if (!word) return false;
    const transformed = transliterateItransString(word + typedChar, lookupWord);
    ctx.editor.replaceRange(wordStart, caretPos, transformed, 'end');
    return true;
  }

  if (mode === 'line') {
    if (ctx.shiftKey || typedChar !== '\n') {
      return false;
    }
    const textBefore = ctx.editor.getRangeText(0, caretPos - 1);
    const lastNewline = textBefore.lastIndexOf('\n');
    const lineStart = lastNewline === -1 ? 0 : lastNewline + 1;
    const line = textBefore.substring(lineStart);
    if (!line) return false;
    const transformed = transliterateItransString(line + '\n', lookupWord);
    ctx.editor.replaceRange(lineStart, caretPos, transformed, 'end');
    return true;
  }

  const prevText = ctx.editor.getRangeText(Math.max(0, caretPos - 3), caretPos - 1);
  const Prev_Char = prevText.length >= 1 ? prevText.charCodeAt(prevText.length - 1) : 0;
  const Sec_Prev_Char = prevText.length >= 2 ? prevText.charCodeAt(prevText.length - 2) : 0;

  return runItransStep(
    typedChar,
    Prev_Char,
    Sec_Prev_Char,
    ctx.shiftKey,
    (charsBeforeCaret, text) => {
      ctx.editor.replaceRange(Math.max(0, caretPos - charsBeforeCaret), caretPos, text, 'end');
      return true;
    },
    (stripTrailingHalant) => {
      if (lookupWord) {
        const scanStart = Math.max(0, caretPos - 65);
        const wordEnd = stripTrailingHalant ? caretPos - 2 : caretPos - 1;
        const before = ctx.editor.getRangeText(scanStart, Math.max(scanStart, wordEnd));
        let wordOffset = before.length;
        while (wordOffset > 0 && !/\s/.test(before[wordOffset - 1])) {
          wordOffset--;
        }
        const word = before.substring(wordOffset);
        if (word) {
          const replacement = lookupWord(word + ' ');
          if (replacement) {
            const finalText = typedChar === '\n' ? replacement.slice(0, -1) + '\n' : replacement;
            const wordStart = scanStart + wordOffset;
            ctx.editor.replaceRange(wordStart, caretPos, finalText, 'end');
            return true;
          }
        }
      }

      if (stripTrailingHalant) {
        ctx.editor.replaceRange(Math.max(0, caretPos - 2), caretPos, typedChar, 'end');
        return true;
      }
      return false;
    }
  );
}
