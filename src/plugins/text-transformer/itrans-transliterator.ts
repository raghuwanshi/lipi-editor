import { EditorInputEventContext, EditorKeyDownEventContext } from '../../app/core';
import { TextTransformerMode } from './text-transformer.service';

export type WordLookupFn = (wordWithSpace: string) => string | undefined;

/**
 * Handles Backspace when the character before the caret is halant (\u094D),
 * deleting both the halant and its preceding consonant in a single keystroke.
 */
export function handleItransKeyDown(ctx: EditorKeyDownEventContext): boolean {
  if (ctx.keyEvent.key !== 'Backspace' || ctx.caretPos !== ctx.selectionEnd || ctx.caretPos < 1) {
    return false;
  }

  if (ctx.editor.getRangeText(ctx.caretPos - 1, ctx.caretPos) === '\u094D') {
    ctx.keyEvent.preventDefault();
    ctx.editor.replaceRange(Math.max(0, ctx.caretPos - 2), ctx.caretPos, '', 'end');
    return true;
  }

  return false;
}

/**
 * Transliterates a complete Roman ITRANS string into Devanagari
 * by replaying the exact character-by-character state machine.
 */
export function transliterateItransString(
  input: string,
  lookupWord?: WordLookupFn
): string {
  let buffer = '';

  const applyChar = (typedChar: string): void => {
    const keyCode = typedChar === '\n' ? 0x000d : typedChar.charCodeAt(0);
    const prevLen = buffer.length;
    const Prev_Char = prevLen >= 1 ? buffer.charCodeAt(prevLen - 1) : 0;
    const Sec_Prev_Char = prevLen >= 2 ? buffer.charCodeAt(prevLen - 2) : 0;

    const replaceBuf = (charsFromEnd: number, text: string): void => {
      const keep = Math.max(0, buffer.length - charsFromEnd);
      buffer = buffer.slice(0, keep) + text;
    };

    const tryWordLookupBuf = (stripTrailingHalant: boolean): void => {
      if (stripTrailingHalant && buffer.endsWith('\u094D')) {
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
            return;
          }
        }
      }
      buffer += typedChar;
    };

    buffer += typedChar;
    const curPos = buffer.length;

    const combineBuf = (Cur_Char: number): void => {
      if (Prev_Char === 0x094d) {
        switch (Cur_Char) {
          case 0x0020:
          case 0x000d:
            buffer = buffer.slice(0, curPos - 1);
            tryWordLookupBuf(true);
            return;
          case 0x002e:
            switch (Sec_Prev_Char) {
              case 0x0915: replaceBuf(3, '\u0958\u094D'); return;
              case 0x0916: replaceBuf(3, '\u0959\u094D'); return;
              case 0x0917: replaceBuf(3, '\u095A\u094D'); return;
              case 0x091c: replaceBuf(3, '\u095B\u094D'); return;
              case 0x0921: replaceBuf(3, '\u095C\u094D'); return;
              case 0x0922: replaceBuf(3, '\u095D\u094D'); return;
              case 0x0928: replaceBuf(3, '\u0929\u094D'); return;
              case 0x092b: replaceBuf(3, '\u095E\u094D'); return;
              case 0x092f: replaceBuf(3, '\u095F\u094D'); return;
              case 0x0930: replaceBuf(3, '\u0931\u094D'); return;
              case 0x0933: replaceBuf(3, '\u0934\u094D'); return;
              default:     replaceBuf(1, '\u093C'); return;
            }
          case 0x0905: replaceBuf(2, ''); return;
          case 0x0906: replaceBuf(2, '\u093E'); return;
          case 0x0907: replaceBuf(2, '\u093F'); return;
          case 0x0908: replaceBuf(2, '\u0940'); return;
          case 0x0909: replaceBuf(2, '\u0941'); return;
          case 0x090a: replaceBuf(2, '\u0942'); return;
          case 0x090b:
            if (Sec_Prev_Char === 0x0933) {
              replaceBuf(3, '\u0962');
              return;
            }
            replaceBuf(2, '\u0943');
            return;
          case 0x090c: replaceBuf(2, '\u0962'); return;
          case 0x090d: replaceBuf(2, '\u0945'); return;
          case 0x090f: replaceBuf(2, '\u0947'); return;
          case 0x0911: replaceBuf(2, '\u0949'); return;
          case 0x0913: replaceBuf(2, '\u094B'); return;
          case 0x0928: replaceBuf(1, '\u0928\u094D'); return;
          case 0x0939:
            switch (Sec_Prev_Char) {
              case 0x0915: replaceBuf(3, '\u0916\u094D'); return;
              case 0x0917: replaceBuf(3, '\u0918\u094D'); return;
              case 0x091a: replaceBuf(3, '\u091B\u094D'); return;
              case 0x091c: replaceBuf(3, '\u091D\u094D'); return;
              case 0x091f: replaceBuf(3, '\u0920\u094D'); return;
              case 0x0921: replaceBuf(3, '\u0922\u094D'); return;
              case 0x0924: replaceBuf(3, '\u0925\u094D'); return;
              case 0x0926: replaceBuf(3, '\u0927\u094D'); return;
              case 0x092a: replaceBuf(3, '\u092B\u094D'); return;
              case 0x092c: replaceBuf(3, '\u092D\u094D'); return;
              case 0x0938: replaceBuf(3, '\u0936\u094D'); return;
              case 0x0936: replaceBuf(3, '\u0937\u094D'); return;
              default:     replaceBuf(1, '\u0939\u094D'); return;
            }
          case 0x092e: replaceBuf(1, '\u092E\u094D'); return;
          case 0x092f:
            if (Sec_Prev_Char === 0x0917) {
              replaceBuf(3, '\u091C\u094D\u091E\u094D');
              return;
            }
            replaceBuf(1, '\u092F\u094D');
            return;
        }
      } else {
        switch (Cur_Char) {
          case 0x0020:
          case 0x000d:
            buffer = buffer.slice(0, curPos - 1);
            tryWordLookupBuf(false);
            return;
          case 0x002e:
            if (Prev_Char === 0x002e) { replaceBuf(2, '\u0964'); return; }
            if (Prev_Char === 0x0964) { replaceBuf(2, '\u0965'); return; }
            break;
          case 0x004d:
            if (Prev_Char === 0x0911) { replaceBuf(2, '\u0950'); return; }
            if (Prev_Char === 0x090a && Sec_Prev_Char === 0x0906) { replaceBuf(3, '\u0950'); return; }
            break;
          case 0x0901:
            if (Prev_Char === 0x090a) { replaceBuf(2, '\u0950'); return; }
            break;
          case 0x0905:
            if (Prev_Char === 0x002e) { replaceBuf(2, '\u093D'); return; }
            if (Prev_Char === 0x0905) { replaceBuf(2, '\u0906'); return; }
            if ((Prev_Char >= 0x0915 && Prev_Char <= 0x0939) || (Prev_Char >= 0x0958 && Prev_Char <= 0x095f)) {
              replaceBuf(1, '\u093E');
              return;
            }
            break;
          case 0x0907:
            if (Prev_Char === 0x0905) { replaceBuf(2, '\u0910'); return; }
            if (Prev_Char === 0x0907) { replaceBuf(2, '\u0908'); return; }
            if (Prev_Char === 0x093f) { replaceBuf(2, '\u0940'); return; }
            if (Prev_Char === 0x0948) { replaceBuf(2, '\u0908'); return; }
            if ((Prev_Char >= 0x0915 && Prev_Char <= 0x0939) || (Prev_Char >= 0x0958 && Prev_Char <= 0x095f)) {
              replaceBuf(1, '\u0948');
              return;
            }
            break;
          case 0x0909:
            if (Prev_Char === 0x0905) { replaceBuf(2, '\u0914'); return; }
            if (Prev_Char === 0x0909) { replaceBuf(2, '\u090A'); return; }
            if (Prev_Char === 0x0913) { replaceBuf(2, '\u0914'); return; }
            if (Prev_Char === 0x0941) { replaceBuf(2, '\u0942'); return; }
            if (Prev_Char === 0x094b) { replaceBuf(2, '\u094C'); return; }
            if ((Prev_Char >= 0x0915 && Prev_Char <= 0x0939) || (Prev_Char >= 0x0958 && Prev_Char <= 0x095f)) {
              replaceBuf(1, '\u094C');
              return;
            }
            break;
          case 0x090b:
            if (Prev_Char === 0x090b) { replaceBuf(2, '\u0960'); return; }
            if (Prev_Char === 0x090c) { replaceBuf(2, '\u0961'); return; }
            if (Prev_Char === 0x0933) {
              replaceBuf(Sec_Prev_Char === 0x094d ? 3 : 2, Sec_Prev_Char === 0x094d ? '\u0962' : '\u090C');
              return;
            }
            if (Prev_Char === 0x0943) { replaceBuf(2, '\u0944'); return; }
            if (Prev_Char === 0x0962) { replaceBuf(2, '\u0963'); return; }
            break;
          case 0x090c: replaceBuf(1, '\u090C'); return;
          case 0x090f:
            if (Prev_Char === 0x007e) {
              replaceBuf(Sec_Prev_Char === 0x094d ? 3 : 2, Sec_Prev_Char === 0x094d ? '\u0946' : '\u090E');
              return;
            }
            if (Prev_Char === 0x090f) { replaceBuf(2, '\u0908'); return; }
            if (Prev_Char === 0x0947) { replaceBuf(2, '\u0940'); return; }
            break;
          case 0x0913:
            if (Prev_Char === 0x007e) {
              replaceBuf(Sec_Prev_Char === 0x094d ? 3 : 2, Sec_Prev_Char === 0x094d ? '\u094A' : '\u0912');
              return;
            }
            if (Prev_Char === 0x002e) { replaceBuf(2, '\u0970'); return; }
            if (Prev_Char === 0x0913) { replaceBuf(2, '\u090A'); return; }
            if (Prev_Char === 0x094b) { replaceBuf(2, '\u0942'); return; }
            break;
          case 0x0923: replaceBuf(Prev_Char === 0x002e ? 2 : 1, Prev_Char === 0x002e ? '\u0901' : '\u0923\u094D'); return;
          case 0x0928: replaceBuf(Prev_Char === 0x002e ? 2 : 1, Prev_Char === 0x002e ? '\u0902' : '\u0928\u094D'); return;
          case 0x092e: replaceBuf(Prev_Char === 0x002e ? 2 : 1, Prev_Char === 0x002e ? '\u0902' : '\u092E\u094D'); return;
          case 0x092f: replaceBuf(1, '\u092F\u094D'); return;
          case 0x0939:
            if (Prev_Char === 0x002e) { replaceBuf(2, '\u094D'); return; }
            if (Prev_Char === 0x0043 || Prev_Char === 0x0063) { replaceBuf(2, '\u091A\u094D'); return; }
            replaceBuf(1, '\u0939\u094D');
            return;
        }
      }

      if (Cur_Char !== keyCode) {
        replaceBuf(1, String.fromCharCode(Cur_Char));
      }
    };

    switch (keyCode) {
      case 0x000d: combineBuf(0x000d); break;
      case 0x0020: combineBuf(0x0020); break;
      case 0x002e: combineBuf(0x002e); break;
      case 0x0030: replaceBuf(1, '\u0966'); break;
      case 0x0031: replaceBuf(1, '\u0967'); break;
      case 0x0032: replaceBuf(1, '\u0968'); break;
      case 0x0033: replaceBuf(1, '\u0969'); break;
      case 0x0034: replaceBuf(1, '\u096A'); break;
      case 0x0035: replaceBuf(1, '\u096B'); break;
      case 0x0036: replaceBuf(1, '\u096C'); break;
      case 0x0037: replaceBuf(1, '\u096D'); break;
      case 0x0038: replaceBuf(1, '\u096E'); break;
      case 0x0039: replaceBuf(1, '\u096F'); break;
      case 0x0041: combineBuf(0x0906); break;
      case 0x0044: replaceBuf(1, '\u0921\u094D'); break;
      case 0x0045: combineBuf(0x090d); break;
      case 0x0047: replaceBuf(1, '\u0919\u094D'); break;
      case 0x0048: replaceBuf(1, '\u0903'); break;
      case 0x0049: combineBuf(0x0908); break;
      case 0x004a: replaceBuf(1, '\u091E\u094D'); break;
      case 0x004c: replaceBuf(1, '\u0933\u094D'); break;
      case 0x004d: combineBuf(0x004d); break;
      case 0x004e: combineBuf(0x0923); break;
      case 0x004f: combineBuf(0x0911); break;
      case 0x0052: combineBuf(0x090b); break;
      case 0x0053: replaceBuf(1, '\u0936\u094D'); break;
      case 0x0054: replaceBuf(1, '\u091F\u094D'); break;
      case 0x0055: combineBuf(0x090a); break;
      case 0x0056: replaceBuf(1, '\u0935\u094D'); break;
      case 0x0057: replaceBuf(1, '\u0935\u094D'); break;
      case 0x0059: replaceBuf(1, '\u092F\u094D'); break;
      case 0x005f: replaceBuf(1, ' '); break;
      case 0x0061: combineBuf(0x0905); break;
      case 0x0062: replaceBuf(1, '\u092C\u094D'); break;
      case 0x0064: replaceBuf(1, '\u0926\u094D'); break;
      case 0x0065: combineBuf(0x090f); break;
      case 0x0066: replaceBuf(1, '\u092B\u094D'); break;
      case 0x0067: replaceBuf(1, '\u0917\u094D'); break;
      case 0x0068: combineBuf(0x0939); break;
      case 0x0069: combineBuf(0x0907); break;
      case 0x006a: replaceBuf(1, '\u091C\u094D'); break;
      case 0x006b: replaceBuf(1, '\u0915\u094D'); break;
      case 0x006c: replaceBuf(1, '\u0932\u094D'); break;
      case 0x006d: combineBuf(0x092e); break;
      case 0x006e: combineBuf(0x0928); break;
      case 0x006f: combineBuf(0x0913); break;
      case 0x0070: replaceBuf(1, '\u092A\u094D'); break;
      case 0x0071: replaceBuf(1, '\u0958\u094D'); break;
      case 0x0072: replaceBuf(1, '\u0930\u094D'); break;
      case 0x0073: replaceBuf(1, '\u0938\u094D'); break;
      case 0x0074: replaceBuf(1, '\u0924\u094D'); break;
      case 0x0075: combineBuf(0x0909); break;
      case 0x0076: replaceBuf(1, '\u0935\u094D'); break;
      case 0x0077: replaceBuf(1, '\u0935\u094D'); break;
      case 0x0078: replaceBuf(1, '\u0915\u094D\u0937\u094D'); break;
      case 0x0079: combineBuf(0x092f); break;
      case 0x007a: replaceBuf(1, '\u095B\u094D'); break;
    }
  };

  for (let i = 0; i < input.length; i++) {
    applyChar(input[i]);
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

  const keyCode = typedChar === '\n' ? 0x000d : typedChar.charCodeAt(0);
  const prevText = ctx.editor.getRangeText(Math.max(0, caretPos - 3), caretPos - 1);
  const Prev_Char = prevText.length >= 1 ? prevText.charCodeAt(prevText.length - 1) : 0;
  const Sec_Prev_Char = prevText.length >= 2 ? prevText.charCodeAt(prevText.length - 2) : 0;

  const replace = (charsBeforeCaret: number, text: string): boolean => {
    ctx.editor.replaceRange(Math.max(0, caretPos - charsBeforeCaret), caretPos, text, 'end');
    return true;
  };

  const tryWordLookup = (stripTrailingHalant: boolean): boolean => {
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
      return replace(2, typedChar);
    }
    return false;
  };

  const combine = (Cur_Char: number): boolean => {
    if (Prev_Char === 0x094d) {
      switch (Cur_Char) {
        case 0x0020:
        case 0x000d:
          return tryWordLookup(true);
        case 0x002e:
          switch (Sec_Prev_Char) {
            case 0x0915: return replace(3, '\u0958\u094D');
            case 0x0916: return replace(3, '\u0959\u094D');
            case 0x0917: return replace(3, '\u095A\u094D');
            case 0x091c: return replace(3, '\u095B\u094D');
            case 0x0921: return replace(3, '\u095C\u094D');
            case 0x0922: return replace(3, '\u095D\u094D');
            case 0x0928: return replace(3, '\u0929\u094D');
            case 0x092b: return replace(3, '\u095E\u094D');
            case 0x092f: return replace(3, '\u095F\u094D');
            case 0x0930: return replace(3, '\u0931\u094D');
            case 0x0933: return replace(3, '\u0934\u094D');
            default:     return replace(1, '\u093C');
          }
        case 0x0905: return replace(2, '');
        case 0x0906: return replace(2, '\u093E');
        case 0x0907: return replace(2, '\u093F');
        case 0x0908: return replace(2, '\u0940');
        case 0x0909: return replace(2, '\u0941');
        case 0x090a: return replace(2, '\u0942');
        case 0x090b:
          if (Sec_Prev_Char === 0x0933) {
            return replace(3, '\u0962');
          }
          return replace(2, '\u0943');
        case 0x090c: return replace(2, '\u0962');
        case 0x090d: return replace(2, '\u0945');
        case 0x090f: return replace(2, '\u0947');
        case 0x0911: return replace(2, '\u0949');
        case 0x0913: return replace(2, '\u094B');
        case 0x0928: return replace(1, '\u0928\u094D');
        case 0x0939:
          switch (Sec_Prev_Char) {
            case 0x0915: return replace(3, '\u0916\u094D');
            case 0x0917: return replace(3, '\u0918\u094D');
            case 0x091a: return replace(3, '\u091B\u094D');
            case 0x091c: return replace(3, '\u091D\u094D');
            case 0x091f: return replace(3, '\u0920\u094D');
            case 0x0921: return replace(3, '\u0922\u094D');
            case 0x0924: return replace(3, '\u0925\u094D');
            case 0x0926: return replace(3, '\u0927\u094D');
            case 0x092a: return replace(3, '\u092B\u094D');
            case 0x092c: return replace(3, '\u092D\u094D');
            case 0x0938: return replace(3, '\u0936\u094D');
            case 0x0936: return replace(3, '\u0937\u094D');
            default:     return replace(1, '\u0939\u094D');
          }
        case 0x092e: return replace(1, '\u092E\u094D');
        case 0x092f:
          if (Sec_Prev_Char === 0x0917) {
            return replace(3, '\u091C\u094D\u091E\u094D');
          }
          return replace(1, '\u092F\u094D');
      }
    } else {
      switch (Cur_Char) {
        case 0x0020:
        case 0x000d:
          return tryWordLookup(false);
        case 0x002e:
          switch (Prev_Char) {
            case 0x002e: return replace(2, '\u0964');
            case 0x0964: return replace(2, '\u0965');
          }
          break;
        case 0x004d:
          switch (Prev_Char) {
            case 0x0911: return replace(2, '\u0950');
            case 0x090a:
              if (Sec_Prev_Char === 0x0906) {
                return replace(3, '\u0950');
              }
              break;
          }
          break;
        case 0x0901:
          if (Prev_Char === 0x090a) {
            return replace(2, '\u0950');
          }
          break;
        case 0x0905:
          switch (Prev_Char) {
            case 0x002e: return replace(2, '\u093D');
            case 0x0905: return replace(2, '\u0906');
            default:
              if (
                (Prev_Char >= 0x0915 && Prev_Char <= 0x0939) ||
                (Prev_Char >= 0x0958 && Prev_Char <= 0x095f)
              ) {
                return replace(1, '\u093E');
              }
              break;
          }
          break;
        case 0x0907:
          switch (Prev_Char) {
            case 0x0905: return replace(2, '\u0910');
            case 0x0907: return replace(2, '\u0908');
            case 0x093f: return replace(2, '\u0940');
            case 0x0948: return replace(2, '\u0908');
            default:
              if (
                (Prev_Char >= 0x0915 && Prev_Char <= 0x0939) ||
                (Prev_Char >= 0x0958 && Prev_Char <= 0x095f)
              ) {
                return replace(1, '\u0948');
              }
              break;
          }
          break;
        case 0x0909:
          switch (Prev_Char) {
            case 0x0905: return replace(2, '\u0914');
            case 0x0909: return replace(2, '\u090A');
            case 0x0913: return replace(2, '\u0914');
            case 0x0941: return replace(2, '\u0942');
            case 0x094b: return replace(2, '\u094C');
            default:
              if (
                (Prev_Char >= 0x0915 && Prev_Char <= 0x0939) ||
                (Prev_Char >= 0x0958 && Prev_Char <= 0x095f)
              ) {
                return replace(1, '\u094C');
              }
              break;
          }
          break;
        case 0x090b:
          switch (Prev_Char) {
            case 0x090b: return replace(2, '\u0960');
            case 0x090c: return replace(2, '\u0961');
            case 0x0933:
              if (Sec_Prev_Char === 0x094d) {
                return replace(3, '\u0962');
              }
              return replace(2, '\u090C');
            case 0x0943: return replace(2, '\u0944');
            case 0x0962: return replace(2, '\u0963');
          }
          break;
        case 0x090c:
          return replace(1, '\u090C');
        case 0x090f:
          switch (Prev_Char) {
            case 0x007e:
              if (Sec_Prev_Char === 0x094d) {
                return replace(3, '\u0946');
              }
              return replace(2, '\u090E');
            case 0x090f: return replace(2, '\u0908');
            case 0x0947: return replace(2, '\u0940');
          }
          break;
        case 0x0913:
          switch (Prev_Char) {
            case 0x007e:
              if (Sec_Prev_Char === 0x094d) {
                return replace(3, '\u094A');
              }
              return replace(2, '\u0912');
            case 0x002e: return replace(2, '\u0970');
            case 0x0913: return replace(2, '\u090A');
            case 0x094b: return replace(2, '\u0942');
          }
          break;
        case 0x0923:
          if (Prev_Char === 0x002e) return replace(2, '\u0901');
          return replace(1, '\u0923\u094D');
        case 0x0928:
          if (Prev_Char === 0x002e) return replace(2, '\u0902');
          return replace(1, '\u0928\u094D');
        case 0x092e:
          if (Prev_Char === 0x002e) return replace(2, '\u0902');
          return replace(1, '\u092E\u094D');
        case 0x092f:
          return replace(1, '\u092F\u094D');
        case 0x0939:
          switch (Prev_Char) {
            case 0x002e: return replace(2, '\u094D');
            case 0x0043:
            case 0x0063: return replace(2, '\u091A\u094D');
            default:     return replace(1, '\u0939\u094D');
          }
      }
    }

    // Fallback when combine() did not match a sequence: replace typed ASCII with Cur_Char if Devanagari
    if (Cur_Char !== keyCode) {
      return replace(1, String.fromCharCode(Cur_Char));
    }
    return false;
  };

  switch (keyCode) {
    case 0x000d: return !ctx.shiftKey && combine(0x000d);
    case 0x0020: return !ctx.shiftKey && combine(0x0020);
    case 0x002e: return combine(0x002e);
    case 0x0030: return replace(1, '\u0966');
    case 0x0031: return replace(1, '\u0967');
    case 0x0032: return replace(1, '\u0968');
    case 0x0033: return replace(1, '\u0969');
    case 0x0034: return replace(1, '\u096A');
    case 0x0035: return replace(1, '\u096B');
    case 0x0036: return replace(1, '\u096C');
    case 0x0037: return replace(1, '\u096D');
    case 0x0038: return replace(1, '\u096E');
    case 0x0039: return replace(1, '\u096F');
    case 0x0041: return combine(0x0906);
    case 0x0044: return replace(1, '\u0921\u094D');
    case 0x0045: return combine(0x090d);
    case 0x0047: return replace(1, '\u0919\u094D');
    case 0x0048: return replace(1, '\u0903');
    case 0x0049: return combine(0x0908);
    case 0x004a: return replace(1, '\u091E\u094D');
    case 0x004c: return replace(1, '\u0933\u094D');
    case 0x004d: return combine(0x004d);
    case 0x004e: return combine(0x0923);
    case 0x004f: return combine(0x0911);
    case 0x0052: return combine(0x090b);
    case 0x0053: return replace(1, '\u0936\u094D');
    case 0x0054: return replace(1, '\u091F\u094D');
    case 0x0055: return combine(0x090a);
    case 0x0056: return replace(1, '\u0935\u094D');
    case 0x0057: return replace(1, '\u0935\u094D');
    case 0x0059: return replace(1, '\u092F\u094D');
    case 0x005f: return replace(1, ' ');
    case 0x0061: return combine(0x0905);
    case 0x0062: return replace(1, '\u092C\u094D');
    case 0x0064: return replace(1, '\u0926\u094D');
    case 0x0065: return combine(0x090f);
    case 0x0066: return replace(1, '\u092B\u094D');
    case 0x0067: return replace(1, '\u0917\u094D');
    case 0x0068: return combine(0x0939);
    case 0x0069: return combine(0x0907);
    case 0x006a: return replace(1, '\u091C\u094D');
    case 0x006b: return replace(1, '\u0915\u094D');
    case 0x006c: return replace(1, '\u0932\u094D');
    case 0x006d: return combine(0x092e);
    case 0x006e: return combine(0x0928);
    case 0x006f: return combine(0x0913);
    case 0x0070: return replace(1, '\u092A\u094D');
    case 0x0071: return replace(1, '\u0958\u094D');
    case 0x0072: return replace(1, '\u0930\u094D');
    case 0x0073: return replace(1, '\u0938\u094D');
    case 0x0074: return replace(1, '\u0924\u094D');
    case 0x0075: return combine(0x0909);
    case 0x0076: return replace(1, '\u0935\u094D');
    case 0x0077: return replace(1, '\u0935\u094D');
    case 0x0078: return replace(1, '\u0915\u094D\u0937\u094D');
    case 0x0079: return combine(0x092f);
    case 0x007a: return replace(1, '\u095B\u094D');
    default:     return false;
  }
}
