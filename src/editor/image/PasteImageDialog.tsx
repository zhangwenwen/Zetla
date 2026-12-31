import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FIGURE_WIDTH } from "@/core/latexTemplates";
import { EXT_IMG, extOf } from "@/project/useProject";
import { extFromMime, type PasteOptions, type precheck } from "./importImage";
import { joinAbs, relativePath, slugify } from "./pathUtils";

interface Props {
  file: File;
  ctx: NonNullable<ReturnType<typeof precheck>>;
  onClose(): void;
  onInsert(options: PasteOptions): void;
}

export function PasteImageDialog({ file, ctx, onClose, onInsert }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const nameField = useRef<HTMLInputElement>(null);
  const hasExtension = EXT_IMG.has(extOf(file.name));
  const extension = hasExtension ? file.name.slice(file.name.lastIndexOf(".") + 1) : extFromMime(file.type);
  const [name, setName] = useState(hasExtension ? file.name.slice(0, file.name.lastIndexOf(".")) : "image");
  const [width, setWidth] = useState(FIGURE_WIDTH);
  const [placement, setPlacement] = useState("htbp");
  const [caption, setCaption] = useState("");
  const [label, setLabel] = useState("");
  const fileName = `${name.trim()}.${extension}`;
  const path = relativePath(ctx.texDir, joinAbs(ctx.root, ctx.imageDir, fileName));
  const validName = !!name.trim() && !/[\\/:*?"<>|%#{}\x00-\x1f]/u.test(name) && !/^\.+$/.test(name.trim());

  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    nameField.current?.select();
    return () => el.close();
  }, []);

  return createPortal(
    <dialog ref={dialog} className="modal sm" aria-label="粘贴图片" style={{ margin: "auto", padding: 0, color: "inherit" }}
      onCancel={onClose}>
      <form onSubmit={(event) => {
        event.preventDefault();
        if (validName && width.trim()) onInsert({ fileName, width: width.trim(), placement, caption, label: label.trim() });
      }}>
        <header className="modal-head"><h2>粘贴图片</h2></header>
        <div className="modal-body" style={{ display: "grid", gap: 8 }}>
          <label>文件名（.{extension}）
            <input className="entry-input" ref={nameField} value={name} required onChange={e => setName(e.target.value)} />
          </label>
          <small>{validName ? `引用路径：${path}` : "请输入有效文件名，避免路径分隔符和 LaTeX 特殊字符。"}</small>
          <label>图片宽度<input className="entry-input" value={width} required onChange={e => setWidth(e.target.value)} /></label>
          <label>浮动位置<input className="entry-input" value={placement} pattern="[htbpH!]*" title="可使用 h、t、b、p、H 或 !" onChange={e => setPlacement(e.target.value)} /></label>
          <label>图题<input className="entry-input" value={caption} onChange={e => setCaption(e.target.value)} /></label>
          <label>标签<input className="entry-input" value={label} placeholder={`fig:${slugify(fileName)}`} onChange={e => setLabel(e.target.value)} /></label>
        </div>
        <footer className="modal-foot">
          <button type="button" className="btn" onClick={onClose}>取消</button>
          <button type="submit" className="btn primary" disabled={!validName || !width.trim()}>插入图片</button>
        </footer>
      </form>
    </dialog>, document.body);
}
