Dolly running a dessert class - AI images (2026-12-09)
=====================================================

WHAT THESE ARE
Dolly's face, head, scarf, blazer, hands and the wooden tray of treats are her REAL photo
(web-app/public/dolly/dolly-tray.jpg), pasted back pixel for pixel. Only the world around her
(the open-air kitchen, the students, the counter, the fruit, the Burle Marx mosaic floor and garden)
is AI-generated. So she looks exactly like herself, because it is her.

Best pick: dolly-class-1-tasting-cheesecake.jpg

HOW
1. mask.py draws a hand-made outline around Dolly + tray in dolly-tray.jpg.
2. gen.py shrinks that cut-out (62% or 70%), places it in a 1080x1350 (4:5) canvas and
   "outpaints" everything outside the outline with Z-Image Turbo (inpainting with
   SetLatentNoiseMask + DifferentialDiffusion, denoise 1.0, 9 steps, cfg 1, res_multistep/simple,
   ModelSamplingAuraFlow shift 3). Then her original pixels are pasted back over the result.
3. prompts.json has the final prompts and seeds. ~40 s per image on the RTX 5060 Ti. Cost: R$0.

Lessons: do not mention "leopard print" in the prompt (the model paints a second chef in leopard);
say "only one teacher, only women". At 62% scale it sometimes invents an extra hand next to her
shoulder: those were thrown out.

COMFYUI INVENTORY (Comfy Desktop 0.47.0, http://127.0.0.1:8000)
- Image models: z_image_turbo_bf16 (text-to-image), wan2.2_ti2v_5B_fp16 (video).
- Text encoders: qwen_3_4b, umt5_xxl_fp8_e4m3fn_scaled. VAEs: ae, wan2.2_vae.
- No checkpoints, LoRAs, clip_vision, IP-Adapter, PuLID, InstantID, ReActor or PhotoMaker models.
  models/insightface/buffalo_1 and models/photomaker are empty folders.
- No local image-EDIT model (Qwen-Image-Edit, Flux Kontext, OmniGen). The nodes for them exist,
  plus paid cloud API nodes (QwenImageEditApi, FluxKontextPro/Max) - not used, they cost money.
- Custom nodes: none of note (omni_loop only).
- Note: the old "ComfyUI.exe" (v0.3.57) in the same Programs folder cannot load Z-Image.
  Use "Comfy Desktop\Comfy Desktop.exe" (v0.47.0), which reads ComfyUI-Shared\models.
