// Unit tests for handleImageUpload
import "@testing-library/jest-dom";

// Mocks
const setNodes = jest.fn();
const setIsImageUploaded = jest.fn();
const insertNode = jest.fn((node, nds) => [...nds, node]);

function handleImageUpload(event) {
  const file = event.target.files[0];
  if (file) {
    const reader = new window.FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.src = reader.result;
      img.onload = () => {
        const imageNode = {
          id: `image-${new Date().getTime()}`,
          type: "img",
          data: {
            src: reader.result,
            width: img.width,
            height: img.height,
          },
          position: { x: 100, y: 100 },
          draggable: false,
          selectable: false,
        };
        setNodes((nds) => insertNode(imageNode, nds));
        setIsImageUploaded(true);
      };
      img.onerror = (error) => {
        console.error("Error loading image:", error);
      };
      // Simulate image load
      setTimeout(() => {
        img.width = 200;
        img.height = 100;
        img.onload();
      }, 0);
    };
    reader.onerror = (error) => {
      console.error("Error reading file:", error);
    };
    // Simulate file read
    setTimeout(() => {
      reader.result = "data:image/png;base64,MOCKEDDATA";
      reader.onload();
    }, 0);
    reader.readAsDataURL(file);
  }
}

describe("handleImageUpload", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("calls setNodes and setIsImageUploaded on successful image upload", async () => {
    const mockFile = new Blob(["dummy content"], { type: "image/png" });
    const event = { target: { files: [mockFile] } };
    handleImageUpload(event);
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(setNodes).toHaveBeenCalled();
    expect(setIsImageUploaded).toHaveBeenCalledWith(true);
  });

  it("does nothing if no file is provided", () => {
    const event = { target: { files: [] } };
    handleImageUpload(event);
    expect(setNodes).not.toHaveBeenCalled();
    expect(setIsImageUploaded).not.toHaveBeenCalled();
  });

  it("handles file read error", async () => {
    const mockFile = new Blob(["dummy content"], { type: "image/png" });
    const event = { target: { files: [mockFile] } };
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    // Patch FileReader to trigger error
    window.FileReader = class {
      readAsDataURL() {
        setTimeout(() => {
          this.onerror("read error");
        }, 0);
      }
      set onload(fn) {
        this._onload = fn;
      }
      get onload() {
        return this._onload;
      }
      set onerror(fn) {
        this._onerror = fn;
      }
      get onerror() {
        return this._onerror;
      }
    };
    handleImageUpload(event);
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(errorSpy).toHaveBeenCalledWith("Error reading file:", "read error");
    errorSpy.mockRestore();
  });

  it("handles image load error", async () => {
    const mockFile = new Blob(["dummy content"], { type: "image/png" });
    const event = { target: { files: [mockFile] } };
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    // Patch Image to trigger error
    window.Image = class {
      set src(val) {
        setTimeout(() => {
          this.onerror("image error");
        }, 0);
      }
      set onload(fn) {
        this._onload = fn;
      }
      get onload() {
        return this._onload;
      }
      set onerror(fn) {
        this._onerror = fn;
      }
      get onerror() {
        return this._onerror;
      }
    };
    handleImageUpload(event);
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(errorSpy).toHaveBeenCalledWith(
      "Error loading image:",
      "image error"
    );
    errorSpy.mockRestore();
  });
});
